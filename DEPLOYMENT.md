# 🚀 Deployment Guide

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Firebase Setup](#firebase-setup)
3. [Local Development](#local-development)
4. [Building for Production](#building-for-production)
5. [Publishing](#publishing)
6. [App Store Submission](#app-store-submission)
7. [Monitoring & Analytics](#monitoring--analytics)

---

## Prerequisites

### Required Tools

- **Node.js**: v18 or higher
- **npm or yarn**: Latest version
- **Expo CLI**: `npm install -g expo-cli`
- **EAS CLI**: `npm install -g eas-cli`
- **Git**: For version control

### Accounts Needed

1. **Expo Account**: [expo.dev](https://expo.dev)
2. **Firebase Project**: [console.firebase.google.com](https://console.firebase.google.com)
3. **Mapbox Account**: [mapbox.com](https://www.mapbox.com)
4. **Stripe Account**: [stripe.com](https://stripe.com) (for payments)
5. **Apple Developer**: [developer.apple.com](https://developer.apple.com) (for iOS)
6. **Google Play Console**: [play.google.com/console](https://play.google.com/console) (for Android)

---

## Firebase Setup

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project"
3. Name: `family-safety-tracker` (or your preferred name)
4. Enable Google Analytics (optional)
5. Click "Create Project"

### Step 2: Enable Authentication

1. In Firebase Console, go to **Authentication**
2. Click "Get Started"
3. Enable sign-in methods:
   - ✅ Email/Password
   - ✅ Google (configure OAuth consent screen)
4. Add authorized domains if needed

### Step 3: Set Up Realtime Database

1. Go to **Realtime Database**
2. Click "Create Database"
3. Choose location (closest to your users)
4. Start in **Test mode** (change later)
5. Update security rules:

```json
{
  "rules": {
    "users": {
      "$uid": {
        ".read": "auth != null && auth.uid == $uid",
        ".write": "auth != null && auth.uid == $uid"
      }
    },
    "familyGroups": {
      "$groupId": {
        ".read": "auth != null && data.child('members').val().includes(auth.uid)",
        ".write": "auth != null && (
          !data.exists() || 
          data.child('adminId').val() == auth.uid
        )"
      }
    },
    "locations": {
      "$uid": {
        ".read": "auth != null",
        ".write": "auth != null && auth.uid == $uid"
      }
    },
    "sosAlerts": {
      ".read": "auth != null",
      ".write": "auth != null"
    },
    "backups": {
      "$uid": {
        ".read": "auth != null && auth.uid == $uid",
        ".write": "auth != null && auth.uid == $uid"
      }
    },
    "subscriptions": {
      "$uid": {
        ".read": "auth != null && auth.uid == $uid",
        ".write": "auth != null && auth.uid == $uid"
      }
    }
  }
}
```

### Step 4: Set Up Cloud Storage

1. Go to **Storage**
2. Click "Get Started"
3. Start in **Test mode**
4. Update security rules:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /backups/{userId}/{allPaths=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### Step 5: Get Firebase Config

1. Go to **Project Settings** (gear icon)
2. Scroll down to "Your apps"
3. Click web icon (</>)
4. Copy configuration values to your `.env` file

---

## Local Development

### Step 1: Clone & Install

```bash
cd c:\Users\moham\Music\familytracker
npm install
```

### Step 2: Configure Environment

Ensure `.env` file exists with your credentials:

```env
# Expo Configuration
EXPO_TUNNEL_SUBDOMAIN=familyshield-5
EXPO_PACKAGER_HOSTNAME=https://familyshield-5.preview.emergentagent.com
EXPO_PUBLIC_BACKEND_URL=https://familyshield-5.preview.emergentagent.com
EXPO_USE_FAST_RESOLVER="1"
METRO_CACHE_ROOT=/app/frontend/.metro-cache

# Firebase Configuration
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_bucket
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_domain
EXPO_PUBLIC_FIREBASE_DATABASE_URL=your_database_url

# Mapbox Configuration
EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN=your_mapbox_token

# Stripe (for production)
EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_key
```

### Step 3: Start Development Server

```bash
npm start
```

### Step 4: Run on Device

```bash
# Android
npm run android

# iOS (macOS only)
npm run ios

# Web
npm run web
```

---

## Building for Production

### Step 1: Configure EAS

```bash
# Login to Expo
eas login

# Initialize EAS
eas build:configure
```

This creates `eas.json`:

```json
{
  "cli": {
    "version": ">= 5.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "app-bundle"
      },
      "ios": {
        "buildConfiguration": "Release"
      }
    }
  },
  "submit": {
    "production": {}
  }
}
```

### Step 2: Build Android APK

```bash
# Preview build (APK for testing)
eas build --platform android --profile preview

# Production build (AAB for Play Store)
eas build --platform android --profile production
```

### Step 3: Build iOS App

```bash
# You'll need Apple Developer account

# Development build
eas build --platform ios --profile development

# Production build
eas build --platform ios --profile production
```

### Step 4: Update app.json for Production

```json
{
  "expo": {
    "name": "Family Shield",
    "slug": "family-shield",
    "version": "1.0.0",
    "ios": {
      "bundleIdentifier": "com.yourcompany.familyshield",
      "buildNumber": "1"
    },
    "android": {
      "package": "com.yourcompany.familyshield",
      "versionCode": 1
    }
  }
}
```

---

## Publishing

### Over-The-Air (OTA) Updates

Expo allows pushing updates without app store approval:

```bash
# Publish to production
eas update --branch production --message "Bug fixes and improvements"

# Publish to staging
eas update --branch staging --message "Testing new features"
```

### App Store Submission

#### Android - Google Play Store

1. **Build Production APK**
   ```bash
   eas build --platform android --profile production
   ```

2. **Download AAB file** from EAS dashboard

3. **Create Google Play Console Account**
   - Pay $25 one-time fee
   - Complete developer profile

4. **Create New App**
   - Fill in app details
   - Upload screenshots (required sizes):
     - Phone: 1080x1920 (min 2, max 8)
     - Tablet: 1200x1920 (optional)
     - Feature graphic: 1024x500

5. **Upload AAB**
   - Go to Production → Releases
   - Create new release
   - Upload AAB file
   - Fill in release notes

6. **Complete Content Rating**
   - Answer questionnaire
   - Get rating certificate

7. **Set Up Pricing & Distribution**
   - Free or Paid
   - Select countries
   - Accept agreements

8. **Submit for Review**
   - Typically takes 1-3 days

#### iOS - Apple App Store

1. **Build Production IPA**
   ```bash
   eas build --platform ios --profile production
   ```

2. **Create App Store Connect Account**
   - Enroll in Apple Developer Program ($99/year)
   - Complete agreements

3. **Create New App**
   - Login to [App Store Connect](https://appstoreconnect.apple.com)
   - Click "+" → New App
   - Fill in app information

4. **Prepare Metadata**
   - App name, subtitle, description
   - Keywords for SEO
   - Support URL, privacy policy URL
   - Screenshots (required sizes):
     - 6.5" Display: 1284x2778
     - 5.5" Display: 1242x2208

5. **Upload Build**
   - EAS automatically uploads to TestFlight
   - Or use Xcode → Organizer

6. **TestFlight Beta Testing** (optional)
   - Add internal testers
   - Add external testers (requires review)

7. **Submit for Review**
   - Select build version
   - Answer review questions
   - Submit
   - Typically takes 1-2 days

---

## Monitoring & Analytics

### Firebase Analytics

Already integrated! Track:
- User signups
- SOS alerts sent
- Backup operations
- Subscription purchases

### Crashlytics

Add Firebase Crashlytics for crash reporting:

```bash
expo install @react-native-firebase/crashlytics
```

### Performance Monitoring

```bash
expo install @react-native-firebase/perf
```

### Sentry (Optional)

Alternative crash reporting:

```bash
npm install @sentry/react-native
npx @sentry/wizard -i reactNative -p ios android
```

---

## Production Checklist

### Security

- [ ] Update Firebase security rules
- [ ] Enable App Check
- [ ] Implement rate limiting
- [ ] Add reCAPTCHA for auth
- [ ] Use environment-specific API keys
- [ ] Enable HTTPS only
- [ ] Implement certificate pinning

### Performance

- [ ] Enable Hermes engine
- [ ] Optimize images (use WebP)
- [ ] Implement code splitting
- [ ] Add loading states
- [ ] Cache API responses
- [ ] Lazy load screens

### Testing

- [ ] Test on real devices
- [ ] Test all payment flows
- [ ] Test offline functionality
- [ ] Test push notifications
- [ ] Test location tracking
- [ ] Verify backup/restore

### Legal

- [ ] Privacy Policy page
- [ ] Terms of Service
- [ ] GDPR compliance
- [ ] Cookie policy
- [ ] Data retention policy
- [ ] User data export

### App Store

- [ ] App icon (1024x1024)
- [ ] Launch screen
- [ ] Screenshots (all sizes)
- [ ] App preview video
- [ ] Age rating
- [ ] Category selection
- [ ] Promotional text

---

## Continuous Integration

### GitHub Actions

Create `.github/workflows/build.yml`:

```yaml
name: Build
on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: 18
      - run: npm install
      - run: npm test
      - run: eas build --platform android --non-interactive
```

---

## Maintenance

### Regular Updates

- **Security patches**: Monthly
- **Feature updates**: Quarterly
- **Bug fixes**: As needed
- **Dependencies**: Review monthly

### Monitoring

- Check Firebase console daily
- Monitor crash reports
- Review user feedback
- Track conversion metrics

---

## Rollback Procedure

If an update causes issues:

```bash
# Rollback OTA update
eas update:delete --branch production

# Or republish previous version
eas update --branch production --message "Rollback to v1.0.0"
```

---

## Support

- **Expo Docs**: https://docs.expo.dev
- **Firebase Docs**: https://firebase.google.com/docs
- **EAS Build**: https://docs.expo.dev/build/introduction/

---

**🎉 Congratulations! Your app is now ready for production!**
