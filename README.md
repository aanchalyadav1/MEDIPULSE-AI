# MediPulse AI

A modern healthcare companion application built with Expo Router, React Native, TypeScript, and clean scalable architecture.

## Features

- **Medication Management**: Track medications with smart reminders
- **Family Care**: Manage health for your loved ones
- **AI-Powered Insights**: Get intelligent health recommendations
- **Offline Support**: SQLite database for offline medication storage
- **Secure Authentication**: Supabase integration with secure storage
- **Modern UI**: Healthcare-themed design with React Native Paper

## Tech Stack

- **Framework**: Expo Router (file-based routing)
- **UI Library**: React Native Paper (Material Design 3)
- **State Management**: Zustand
- **Database**: SQLite (expo-sqlite) for offline storage
- **Backend**: Supabase (placeholder configuration)
- **Language**: TypeScript
- **Styling**: Custom healthcare-themed palette

## Project Structure

```
MediPulseAI/
├── app/                    # Expo Router pages
│   ├── _layout.tsx        # Root layout with theme provider
│   ├── index.tsx          # Welcome screen
│   ├── auth/              # Authentication screens
│   │   ├── login.tsx
│   │   └── register.tsx
│   └── dashboard/         # Main dashboard
│       └── index.tsx
├── components/            # Reusable UI components
│   ├── LoadingScreen.tsx
│   └── index.ts
├── constants/             # App constants
│   ├── theme.ts          # Theme configuration
│   └── app.ts            # App constants
├── database/             # Database services
│   └── sqlite.ts         # SQLite service layer
├── features/             # Feature modules (future)
├── hooks/                # Custom React hooks (future)
├── services/             # External service integrations
│   └── supabase.ts       # Supabase client configuration
├── store/                # Zustand global state
│   ├── authStore.ts      # Authentication state
│   ├── profileStore.ts   # User profile state
│   ├── onboardingStore.ts # Onboarding state
│   └── index.ts
├── types/                # TypeScript type definitions
│   └── index.ts
├── utils/                # Utility functions
│   ├── helpers.ts        # Helper functions
│   ├── validation.ts     # Validation schemas
│   └── index.ts
└── assets/               # Static assets
```

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Expo Go app (for testing on device)
- Android Studio / Xcode (for building locally)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd MediPulseAI
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

4. Run on your preferred platform:
```bash
# Expo Go (recommended for development)
npm run android    # Scan QR code with Expo Go
npm run ios        # Scan QR code with Expo Go
npm run web        # Open in browser
```

### Environment Variables

Create a `.env` file in the root directory:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Architecture

### State Management

The app uses Zustand for global state management with three main stores:

- **authStore**: User authentication and session management
- **profileStore**: User profile data
- **onboardingStore**: Onboarding flow state

### Database

SQLite is used for offline medication storage with the following schema:

- `medications`: Medication records
- `medication_reminders`: Reminder schedules

### Theme System

A healthcare-themed color palette with accessibility-friendly colors:

- Primary: Dark blue (#1E3A8A)
- Secondary: Cyan (#06B6D4)
- Accent: Emerald green (#10B981)

### Routing

Expo Router provides file-based routing with the following structure:

- `/` - Welcome screen
- `/auth/login` - Login page
- `/auth/register` - Registration page
- `/dashboard` - Main dashboard

## Development Guidelines

### Code Style

- Use TypeScript for all new code
- Follow the existing folder structure
- Keep components modular and reusable
- Add comments for complex logic
- Use the provided theme constants

### Adding New Features

1. Create feature folder in `features/`
2. Add types to `types/index.ts`
3. Add constants if needed to `constants/`
4. Create Zustand store if state management is needed
5. Add routes in `app/` directory
6. Create reusable components in `components/`

### Testing

```bash
# Run tests (when implemented)
npm test
```

## Future Enhancements

- [ ] Complete Supabase integration
- [ ] Implement medication reminder notifications
- [ ] Add family member management
- [ ] OCR for medication labels
- [ ] AI-powered health insights
- [ ] Offline sync with Supabase
- [ ] Add comprehensive tests
- [ ] Implement analytics

## Compatibility

- ✅ Expo Go compatible
- ✅ iOS and Android support
- ✅ Web support (limited)
- ✅ TypeScript strict mode enabled

## License

[Your License Here]

## Support

For issues and questions, please open an issue on GitHub.
