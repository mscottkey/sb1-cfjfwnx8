import { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { initializeDatabase } from '../lib/database';

export default function Index() {
  useEffect(() => {
    initializeDatabase().catch(console.error);
  }, []);

  return <Redirect href="/(tabs)" />;
}