# Meltdown Tracker - Voice-First Mobile App

A privacy-minded, voice-first React Native (Expo) app for parents of autistic children to log meltdowns in seconds, see patterns, and export therapist/IEP-ready reports.

## Features

### Core Features
- **Voice-First Logging**: One-tap voice recording with AI transcription and structured data extraction
- **Offline-First**: SQLite local storage with background sync capabilities
- **Manual Logging**: Quick forms with optional fields for immediate meltdown tracking
- **Analytics Dashboard**: Charts showing patterns, triggers, and time-of-day insights
- **PDF Reports**: Generate therapist-ready reports for IEP meetings and professional consultations
- **Subscription Tiers**: Multiple tiers with feature gating (Free, Essentials, Premium, Therapist Pro)

### Privacy & Security
- **PII Masking**: Names and personal identifiers are masked before AI analysis
- **Local Storage**: All data stored locally first, with optional cloud sync
- **No Ads**: Clean, focused experience without advertising
- **Data Control**: Users maintain full control over their data with export/delete options

## Tech Stack

### Mobile App
- **React Native** with Expo SDK 53+
- **TypeScript** for type safety
- **Zustand** for state management
- **SQLite** via expo-sqlite for local storage
- **expo-av** for audio recording
- **Victory Native** for charts and analytics
- **Supabase** for authentication and cloud sync

### Server API
- **Node.js** with Express and TypeScript
- **OpenAI Whisper** for voice transcription
- **GPT-4o-mini** for structured data extraction
- **PDFMake** for report generation
- **Multer** for file upload handling

## Getting Started

### Prerequisites
- Node.js 18+ 
- Expo CLI (`npm install -g @expo/cli`)
- iOS Simulator or Android emulator (for testing)
- OpenAI API key (for voice transcription)

### Installation

1. **Clone and install dependencies:**
   ```bash
   npm install
   cd server && npm install && cd ..
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   
   cd server
   cp .env.example .env
   # Add your OPENAI_API_KEY
   ```

3. **Start the server:**
   ```bash
   cd server
   npm run dev
   ```

4. **Start the Expo app:**
   ```bash
   npm run dev
   ```

### iOS/Android Build Instructions

#### Development Build
```bash
# Install EAS CLI
npm install -g eas-cli

# Configure builds
eas build:configure

# Build for iOS (requires Apple Developer account)
eas build --platform ios --profile development

# Build for Android
eas build --platform android --profile development
```

#### Production Build
```bash
# iOS App Store
eas build --platform ios --profile production

# Android Play Store
eas build --platform android --profile production
```

## Subscription Tiers

### Free Tier
- Manual logging
- 7-day insights
- 1 report total

### Parent Essentials ($9.99/month)
- Unlimited manual logs
- 30-day insights  
- Monthly reports

### Parent Premium ($19.99/month)
- Voice logging with AI transcription
- Unlimited reports
- Weekly digest
- Partner account invites

### Therapist Pro ($49.99/month)
- Multi-child dashboard
- Professional tools
- Advanced analytics
- Per-client exports

## Development Features

### Tier Testing
In development mode, tier switching is enabled without in-app purchases. Toggle this in Settings > Developer > Development Mode.

### Offline Testing
The app works offline-first. Network requests are queued when offline and processed when connectivity returns.

## API Endpoints

### Server Endpoints
- `POST /api/transcribe` - Audio transcription via OpenAI Whisper
- `POST /api/structure` - Extract structured data from transcripts
- `POST /api/reports/pdf` - Generate PDF reports
- `GET /health` - Health check

### PII Masking
All transcripts are automatically masked for common names and identifiers before being sent to AI services, ensuring privacy compliance.

## Database Schema

### Local SQLite Tables
- `children` - Child profiles
- `meltdowns` - Meltdown records with structured data
- `reports` - Generated report metadata
- `user_profile` - User account and tier information
- `sync_queue` - Offline operation queue

## Testing

### Unit Tests
```bash
npm test
```

### E2E Tests (Future)
Integration with Detox for end-to-end testing of core user flows.

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, please contact us at support@meltdowntracker.app or visit our Help Center.