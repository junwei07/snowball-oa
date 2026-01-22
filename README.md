# Snowball

A modern React Native mobile application built with Expo, featuring user authentication, biometric login, and a tab-based navigation system.

## Features

- **User Authentication**: Secure login system with Firebase integration
- **Biometric Authentication**: Support for fingerprint and face recognition
- **Tab-Based Navigation**: Intuitive navigation between Home, Create, and Profile screens
- **Image Sharing**: Upload and share images with friends
- **Responsive Design**: Built with NativeWind (Tailwind CSS for React Native) for consistent styling
- **Platform**: Runs on Android
- **TypeScript**: Fully typed for better development experience

## Tech Stack

- **Framework**: React Native with Expo
- **Language**: TypeScript
- **Styling**: NativeWind (Tailwind CSS)
- **Navigation**: Expo Router with React Navigation
- **Authentication**: Firebase Auth
- **Storage**: Firebase (for post data)
- **Biometrics**: Expo Local Authentication
- **State Management**: React Context (AuthContext)
- **Linting**: ESLint

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (version 18 or later) - [Download here](https://nodejs.org/)
- **npm** or **yarn** package manager
- **Expo CLI** - Install globally with `npm install -g @expo/cli`
- **Git** - For version control

### Platform-Specific Requirements


#### Android

- Android Studio with Android SDK
- Android Emulator or physical device

#### Web

- Modern web browser (Chrome, Firefox, Safari, Edge)

## Installation

1. **Clone the repository**:

   ```bash
   git clone <repository-url>
   cd Snowball
   ```

2. **Install dependencies**:

   ```bash
   npm install
   ```

3. **Set up Firebase**:
   - Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
   - Enable Authentication and Firestore Database
   - Copy your Firebase config to `firebaseConfig.js`
   - Update the config object with your project credentials

4. **Configure environment** (if needed):
   - Check `expo-env.d.ts` for environment variable types
   - Set up any required environment variables

## Running the App

### Development Mode

Start the development server:

```bash
npx expo start
```

This will open the Expo Developer Tools in your browser. You can then:

- **iOS Simulator**: Press `i` or select "Run on iOS simulator"
- **Android Emulator**: Press `a` or select "Run on Android emulator"
- **Physical Device**: Scan the QR code with the Expo Go app
- **Web**: Press `w` or select "Run in web browser"

### Platform-Specific Commands

```bash
# iOS
npm run ios

# Android
npm run android

# Web
npm run web
```

## Project Structure

```
Snowball/
├── app/                          # Main application screens (file-based routing)
│   ├── _layout.tsx              # Root layout
│   ├── (auth)/                  # Authentication group
│   │   ├── _layout.tsx
│   │   └── login.tsx
│   └── (tabs)/                  # Tab navigation group
│       ├── _layout.tsx
│       ├── create.tsx
│       ├── home.tsx
│       └── profile.tsx
├── assets/                      # Static assets
│   ├── data/                    # Seed data files
│   └── images/                  # Image assets
├── components/                  # Reusable UI components
│   └── CustomButton.tsx
├── contexts/                    # React contexts
│   └── AuthContext.tsx
├── hooks/                       # Custom React hooks
│   └── biometric.ts
├── lib/                         # Utility libraries
│   └── biometric.ts
├── scripts/                     # Utility scripts
│   └── reset-project.js
├── app.json                     # Expo configuration
├── babel.config.cjs             # Babel configuration
├── eslint.config.js             # ESLint configuration
├── firebaseConfig.js            # Firebase configuration
├── global.css                   # Global styles
├── metro.config.js              # Metro bundler config
├── nativewind-env.d.ts          # NativeWind type definitions
├── package.json                 # Dependencies and scripts
├── tailwind.config.js           # Tailwind CSS configuration
├── tsconfig.json                # TypeScript configuration
└── README.md                    # This file
```

## Key Files Explanation

- **`app/_layout.tsx`**: Root layout component with navigation setup
- **`app/(auth)/login.tsx`**: Login screen with biometric support
- **`app/(tabs)/home.tsx`**: Main feed/home screen
- **`app/(tabs)/create.tsx`**: Content creation screen
- **`app/(tabs)/profile.tsx`**: User profile screen
- **`contexts/AuthContext.tsx`**: Authentication state management
- **`firebaseConfig.js`**: Firebase project configuration
- **`hooks/biometric.ts`**: Biometric authentication hook
- **`lib/biometric.ts`**: Biometric utility functions

## Development Scripts

- `npm start` - Start Expo development server
- `npm run android` - Run on Android emulator
- `npm run ios` - Run on iOS simulator
- `npm run web` - Run in web browser
- `npm run lint` - Run ESLint
- `npm run reset-project` - Reset project (utility script)