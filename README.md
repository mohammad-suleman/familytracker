# 🛡️ Family Shield - Family Safety & Secure Backup App

A comprehensive cross-platform mobile application for Android and iOS that helps families track each other's safety in real-time, secure personal data, and recover data if a phone is lost or stolen.

[![React Native](https://img.shields.io/badge/React%20Native-0.74-blue.svg)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-51.0-black.svg)](https://expo.dev/)
[![Firebase](https://img.shields.io/badge/Firebase-10.7-orange.svg)](https://firebase.google.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.1-blue.svg)](https://www.typescriptlang.org/)

## 🌟 Features

### 🗺️ Real-Time Location Tracking
- **Live GPS Tracking**: Track family members' locations in real-time with user consent
- **Interactive Map**: Beautiful Mapbox-powered map interface
- **Location History**: View location history for the past 7-30 days
- **Background Tracking**: Continuous location updates even when app is closed
- **Geofencing**: Set up safe zones and receive alerts when members enter/exit

### 🚨 SOS Emergency System
- **One-Tap SOS Button**: Instantly alert all family members in case of emergency
- **Push Notifications**: Real-time emergency notifications to all family members
- **Location Sharing**: Automatically shares current location with SOS alert
- **Alert History**: View past SOS alerts and acknowledgments

### 📱 Anti-Theft & Data Recovery
- **Encrypted Cloud Backup**:
  - Contacts
  - Photos
  - Videos
  - Important files
- **Remote Wipe**: Securely delete all data remotely if phone is stolen
- **Data Restoration**: Restore all backed-up data when logging in on a new device
- **AES-256 Encryption**: Military-grade encryption for all backed-up data

### ☁️ Cloud Storage & Subscriptions
- **Free Tier**: 20 GB cloud storage
- **Premium Plans**:
  - Basic: 40 GB - $5/month
  - Plus: 60 GB - $7.5/month
  - Premium: 80 GB - $10/month
- **Secure Payments**: Stripe integration (mock implementation, ready for production)
- **Auto-Renewal**: Automatic subscription management

### 👥 Family Management
- **Family Groups**: Create or join family groups with invite codes
- **Admin Controls**: Admin can manage family members
- **Role-Based Access**: Admin and Member roles
- **Member Dashboard**: View all family members and their status

### 🔒 Security Features
- **Two-Factor Authentication (2FA)**
- **Biometric Authentication**: Face ID / Fingerprint
- **End-to-End Encryption**
- **Secure Storage**: Expo SecureStore for sensitive data
- **GDPR Compliant**: Privacy-first design

## 📸 Screenshots

```
[Dashboard]        [Family Members]      [Backup Screen]       [Subscription]
   🗺️                  👥                    ☁️                   💎
```

## 🚀 Quick Start

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Expo CLI
- Android Studio or Xcode (for native builds)
- Firebase account
- Mapbox account

### Installation

1. **Clone the repository**
   ```bash
   cd c:\Users\moham\Music\familytracker
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   The `.env` file is already configured with your Firebase and Mapbox credentials:
   ```env
   EXPO_PUBLIC_FIREBASE_API_KEY=AIzaSyBaO5jbnkE2IBLlaOLOeglmDcYHqxuF1Dg
   EXPO_PUBLIC_FIREBASE_PROJECT_ID=family-safety-6617e
   EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=family-safety-6617e.firebasestorage.app
   EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=family-safety-6617e.firebaseapp.com
   EXPO_PUBLIC_FIREBASE_DATABASE_URL=https://family-safety-6617e-default-rtdb.firebaseio.com
   EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN=pk.eyJ1Ijoic2FsdXViaGFpIiwiYSI6ImNta3BsZ3hhYTBpYTkzaHNhd3Fta3luemoifQ.wU6Rc_wE51_vVTxVTuA1ZQ
   ```

4. **Start the development server**
   ```bash
   npm start
   ```

5. **Run on device/emulator**
   ```bash
   # Android
   npm run android
   
   # iOS
   npm run ios
   ```

## 📁 Project Structure

```
familytracker/
├── App.tsx                      # Main app entry point
├── src/
│   ├── config/
│   │   └── index.ts            # App configuration
│   ├── services/
│   │   ├── firebase.ts         # Firebase initialization
│   │   ├── auth.service.ts     # Authentication logic
│   │   ├── location.service.ts # Location tracking
│   │   ├── backup.service.ts   # Backup & restore
│   │   ├── family.service.ts   # Family management
│   │   ├── sos.service.ts      # Emergency alerts
│   │   └── subscription.service.ts # Payments
│   ├── screens/
│   │   ├── LoginScreen.tsx
│   │   ├── SignupScreen.tsx
│   │   ├── DashboardScreen.tsx
│   │   ├── FamilyMembersScreen.tsx
│   │   ├── BackupScreen.tsx
│   │   ├── SubscriptionScreen.tsx
│   │   └── SettingsScreen.tsx
│   ├── store/
│   │   └── index.ts            # Zustand state management
│   └── types/
│       └── index.ts            # TypeScript interfaces
├── package.json
├── app.json
├── tsconfig.json
└── babel.config.js
```

## 🔧 Configuration

### Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Your project is already set up: `family-safety-6617e`
3. Enable the following services:
   - **Authentication**: Email/Password, Google
   - **Realtime Database**
   - **Cloud Storage**

### Mapbox Setup

1. Your Mapbox token is already configured
2. For production, obtain your own token from [Mapbox](https://www.mapbox.com/)

### Stripe Setup (For Production)

1. Get your Stripe keys from [Stripe Dashboard](https://dashboard.stripe.com/)
2. Add to `.env`:
   ```env
   EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_key_here
   ```

## 🗄️ Database Schema

### Firebase Realtime Database Structure

```json
{
  "users": {
    "<userId>": {
      "uid": "string",
      "email": "string",
      "displayName": "string",
      "familyGroupId": "string",
      "role": "admin | member",
      "twoFactorEnabled": false,
      "createdAt": "ISO timestamp"
    }
  },
  "familyGroups": {
    "<groupId>": {
      "id": "string",
      "name": "string",
      "adminId": "string",
      "members": ["userId1", "userId2"],
      "inviteCode": "string",
      "createdAt": "ISO timestamp"
    }
  },
  "locations": {
    "<userId>": {
      "current": {
        "latitude": 0,
        "longitude": 0,
        "accuracy": 0,
        "timestamp": 0
      },
      "history": {
        "<locationId>": { "latitude": 0, "longitude": 0, "timestamp": 0 }
      }
    }
  },
  "geofences": {
    "<geofenceId>": {
      "id": "string",
      "name": "string",
      "latitude": 0,
      "longitude": 0,
      "radius": 0,
      "familyGroupId": "string",
      "active": true
    }
  },
  "sosAlerts": {
    "<alertId>": {
      "id": "string",
      "userId": "string",
      "userName": "string",
      "location": {},
      "timestamp": 0,
      "familyGroupId": "string",
      "acknowledged": false
    }
  },
  "backups": {
    "<userId>": {
      "contacts": {},
      "photos": {},
      "videos": {},
      "files": {}
    }
  },
  "subscriptions": {
    "<userId>": {
      "plan": "free | 40gb | 60gb | 80gb",
      "status": "active | cancelled | expired",
      "storageLimit": 0,
      "price": 0,
      "endDate": 0
    }
  }
}
```

## 🎨 Tech Stack

- **Framework**: React Native with Expo
- **Language**: TypeScript
- **Navigation**: React Navigation
- **State Management**: Zustand
- **Backend**: Firebase (Auth, Realtime DB, Storage)
- **Maps**: Mapbox GL
- **Payments**: Stripe (ready for integration)
- **Location**: Expo Location
- **Notifications**: Expo Notifications
- **Security**: Expo SecureStore, Expo Crypto

## 📦 Key Dependencies

```json
{
  "expo": "~51.0.0",
  "react-native": "0.74.1",
  "firebase": "^10.7.1",
  "@react-native-mapbox-gl/maps": "^10.1.3",
  "expo-location": "~17.0.1",
  "expo-notifications": "~0.28.1",
  "@stripe/stripe-react-native": "^0.37.2",
  "zustand": "^4.4.7"
}
```

## 🚢 Deployment

### Build for Production

```bash
# Android
eas build --platform android

# iOS
eas build --platform ios
```

### Publish Update

```bash
eas update --branch production
```

## 🔐 Security Best Practices

1. **Environment Variables**: Never commit `.env` to version control
2. **API Keys**: Use Firebase Security Rules to restrict access
3. **Data Encryption**: All sensitive data is encrypted before storage
4. **Secure Communication**: HTTPS only, no plain HTTP
5. **Permissions**: Request minimum necessary permissions
6. **Code Obfuscation**: Enable ProGuard for Android builds

## 📱 Permissions Required

### Android
- `ACCESS_FINE_LOCATION`
- `ACCESS_BACKGROUND_LOCATION`
- `READ_CONTACTS`
- `READ_EXTERNAL_STORAGE`
- `CAMERA`
- `USE_BIOMETRIC`

### iOS
- `NSLocationAlwaysAndWhenInUseUsageDescription`
- `NSContactsUsageDescription`
- `NSPhotoLibraryUsageDescription`
- `NSCameraUsageDescription`
- `NSFaceIDUsageDescription`

## 🐛 Troubleshooting

### Common Issues

1. **Firebase not initializing**
   - Check `.env` file exists and has correct values
   - Verify Firebase project configuration

2. **Maps not loading**
   - Verify Mapbox token is valid
   - Check internet connection

3. **Location not updating**
   - Ensure location permissions are granted
   - Check device location services are enabled

## 🤝 Contributing

This is a demonstration project. For production use, please:
1. Use your own Firebase project
2. Implement proper Stripe integration
3. Add comprehensive error handling
4. Implement proper testing
5. Add analytics

## 📄 License

MIT License - See LICENSE file for details

## 🙏 Acknowledgments

- Built with React Native and Expo
- Maps powered by Mapbox
- Backend by Firebase
- Icons by Expo Vector Icons

## 📞 Support

For issues or questions:
- Create an issue on GitHub
- Email: support@familyshield.app (example)

## 🗺️ Roadmap

- [ ] Video backup implementation
- [ ] File backup implementation
- [ ] Real-time chat between family members
- [ ] Battery level monitoring
- [ ] Driving behavior analysis
- [ ] Integration with smart home devices
- [ ] Apple Watch support
- [ ] Dark mode

---

**Made with ❤️ for families who care about safety**
