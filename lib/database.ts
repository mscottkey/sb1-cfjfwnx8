import * as SQLite from 'expo-sqlite';
import { Child, Meltdown, Report, User, QueueItem } from '../types/database';

let db: SQLite.SQLiteDatabase;

export async function initializeDatabase() {
  db = await SQLite.openDatabaseAsync('meltdowntracker.db');
  
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    
    CREATE TABLE IF NOT EXISTS children (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      birthdate TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    
    CREATE TABLE IF NOT EXISTS meltdowns (
      id TEXT PRIMARY KEY,
      child_id TEXT NOT NULL,
      occurred_at TEXT NOT NULL,
      duration_minutes INTEGER,
      severity INTEGER,
      trigger_tags TEXT,
      behaviors TEXT,
      calming_actions TEXT,
      notes TEXT,
      raw_transcript TEXT,
      ai_version TEXT,
      synced_at TEXT,
      deleted INTEGER DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (child_id) REFERENCES children (id)
    );
    
    CREATE TABLE IF NOT EXISTS reports (
      id TEXT PRIMARY KEY,
      child_id TEXT NOT NULL,
      range_from TEXT NOT NULL,
      range_to TEXT NOT NULL,
      url TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (child_id) REFERENCES children (id)
    );
    
    CREATE TABLE IF NOT EXISTS user_profile (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      tier TEXT NOT NULL DEFAULT 'FREE',
      auth_provider TEXT NOT NULL DEFAULT 'supabase',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    
    CREATE TABLE IF NOT EXISTS sync_queue (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      payload TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    
    CREATE INDEX IF NOT EXISTS idx_meltdowns_child_occurred ON meltdowns(child_id, occurred_at);
    CREATE INDEX IF NOT EXISTS idx_meltdowns_synced ON meltdowns(synced_at);
    CREATE INDEX IF NOT EXISTS idx_queue_status ON sync_queue(status);
  `);
}

// Children CRUD
export async function createChild(child: Omit<Child, 'created_at'>): Promise<Child> {
  const created_at = new Date().toISOString();
  const newChild = { ...child, created_at };
  
  await db.runAsync(
    'INSERT INTO children (id, name, birthdate, created_at) VALUES (?, ?, ?, ?)',
    [newChild.id, newChild.name, newChild.birthdate, newChild.created_at]
  );
  
  return newChild;
}

export async function getChildren(): Promise<Child[]> {
  const result = await db.getAllAsync('SELECT * FROM children ORDER BY created_at ASC');
  return result as Child[];
}

// Meltdowns CRUD
export async function createMeltdown(meltdown: Omit<Meltdown, 'created_at'>): Promise<Meltdown> {
  const newMeltdown = {
    ...meltdown,
    trigger_tags: JSON.stringify(meltdown.trigger_tags || []),
    behaviors: JSON.stringify(meltdown.behaviors || []),
    calming_actions: JSON.stringify(meltdown.calming_actions || []),
  };
  
  await db.runAsync(
    `INSERT INTO meltdowns 
     (id, child_id, occurred_at, duration_minutes, severity, trigger_tags, behaviors, calming_actions, notes, raw_transcript, ai_version, synced_at, deleted) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      newMeltdown.id,
      newMeltdown.child_id,
      newMeltdown.occurred_at,
      newMeltdown.duration_minutes,
      newMeltdown.severity,
      newMeltdown.trigger_tags,
      newMeltdown.behaviors,
      newMeltdown.calming_actions,
      newMeltdown.notes,
      newMeltdown.raw_transcript,
      newMeltdown.ai_version,
      newMeltdown.synced_at,
      newMeltdown.deleted || 0,
    ]
  );
  
  return {
    ...meltdown,
    created_at: new Date().toISOString(),
  };
}

export async function getMeltdownsByChild(childId: string, limit?: number): Promise<Meltdown[]> {
  const query = `
    SELECT * FROM meltdowns 
    WHERE child_id = ? AND deleted = 0 
    ORDER BY occurred_at DESC 
    ${limit ? `LIMIT ${limit}` : ''}
  `;
  
  const result = await db.getAllAsync(query, [childId]);
  
  return result.map((row: any) => ({
    ...row,
    trigger_tags: row.trigger_tags ? JSON.parse(row.trigger_tags) : [],
    behaviors: row.behaviors ? JSON.parse(row.behaviors) : [],
    calming_actions: row.calming_actions ? JSON.parse(row.calming_actions) : [],
  })) as Meltdown[];
}

export async function updateMeltdown(id: string, updates: Partial<Meltdown>): Promise<void> {
  const fields = [];
  const values = [];
  
  if (updates.duration_minutes !== undefined) {
    fields.push('duration_minutes = ?');
    values.push(updates.duration_minutes);
  }
  if (updates.severity !== undefined) {
    fields.push('severity = ?');
    values.push(updates.severity);
  }
  if (updates.trigger_tags !== undefined) {
    fields.push('trigger_tags = ?');
    values.push(JSON.stringify(updates.trigger_tags));
  }
  if (updates.behaviors !== undefined) {
    fields.push('behaviors = ?');
    values.push(JSON.stringify(updates.behaviors));
  }
  if (updates.calming_actions !== undefined) {
    fields.push('calming_actions = ?');
    values.push(JSON.stringify(updates.calming_actions));
  }
  if (updates.notes !== undefined) {
    fields.push('notes = ?');
    values.push(updates.notes);
  }
  
  if (fields.length > 0) {
    values.push(id);
    await db.runAsync(
      `UPDATE meltdowns SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
  }
}

// Queue operations
export async function addToQueue(item: Omit<QueueItem, 'id' | 'created_at'>): Promise<void> {
  const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
  const created_at = new Date().toISOString();
  
  await db.runAsync(
    'INSERT INTO sync_queue (id, type, payload, status, created_at) VALUES (?, ?, ?, ?, ?)',
    [id, item.type, JSON.stringify(item.payload), item.status, created_at]
  );
}

export async function getQueueItems(status?: string): Promise<QueueItem[]> {
  const query = status 
    ? 'SELECT * FROM sync_queue WHERE status = ? ORDER BY created_at ASC'
    : 'SELECT * FROM sync_queue ORDER BY created_at ASC';
  
  const params = status ? [status] : [];
  const result = await db.getAllAsync(query, params);
  
  return result.map((row: any) => ({
    ...row,
    payload: JSON.parse(row.payload),
  })) as QueueItem[];
}

export async function updateQueueItemStatus(id: string, status: string): Promise<void> {
  await db.runAsync('UPDATE sync_queue SET status = ? WHERE id = ?', [status, id]);
}