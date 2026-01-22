# 🚀 Quick Start Guide

## Welcome to Family Shield!

This guide will help you get the app running on your machine in **under 10 minutes**.

---

## ⚡ Prerequisites

Before you start, make sure you have:

- ✅ **Windows 10/11** (you're already on it!)
- ✅ **Node.js 18+** - [Download here](https://nodejs.org/)
- ✅ **Git** - [Download here](https://git-scm.com/)
- ✅ **Android Studio** or **iOS device** with Expo Go app

---

## 📦 Installation Steps

### Step 1: Open PowerShell

Press `Win + X` and select "Windows PowerShell" or "Windows Terminal"

### Step 2: Navigate to the Project

```powershell
cd C:\Users\moham\Music\familytracker
```

### Step 3: Install Dependencies

```powershell
npm install
```

This will take 2-3 minutes. ☕ Grab a coffee!

### Step 4: Verify Installation

```powershell
npm run type-check
```

If you see TypeScript errors, that's okay! They'll be resolved once packages are installed.

---

## 🔥 Running the App

### Option A: Using Expo Go (Easiest)

1. **Install Expo Go** on your phone:
   - [Android](https://play.google.com/store/apps/details?id=host.exp.exponent)
   - [iOS](https://apps.apple.com/app/expo-go/id982107779)

2. **Start the development server:**
   ```powershell
   npm start
   ```

3. **Scan the QR code** with your phone camera (iOS) or Expo Go app (Android)

### Option B: Android Emulator

1. **Open Android Studio** → AVD Manager → Start an emulator

2. **Run the command:**
   ```powershell
   npm run android
   ```

### Option C: Web Browser (Limited)

```powershell
npm run web
```

Opens at `http://localhost:19006`

---

## 🎯 First Steps in the App

### 1. Create an Account

- Open the app
- Tap "Sign Up"
- Enter:
  - Name: `Test User`
  - Email: `test@example.com`
  - Password: `test123` (min 6 chars)
- Check your email for verification (optional)

### 2. Create a Family Group

- Go to "Family" tab
- Tap "Create Family Group"
- Name it: `Test Family`
- Note your **invite code** (e.g., `ABC12XYZ`)

### 3. Test Location Tracking

- Go to "Home" (Dashboard)
- Grant location permission when prompted
- See your location on the map 🗺️

### 4. Test SOS Feature

- Tap the big red **SOS** button
- Confirm the alert
- Check notifications

### 5. Try Backup

- Go to "Backup" tab
- Tap "Contacts" to backup
- Grant contacts permission
- See storage usage update

---

## 🐛 Troubleshooting

### Issue: "Cannot find module"

**Solution:**
```powershell
rm -r node_modules
rm package-lock.json
npm install
```

### Issue: Metro bundler error

**Solution:**
```powershell
npm start -- --reset-cache
```

### Issue: Android build failed

**Solution:**
```powershell
cd android
./gradlew clean
cd ..
npm run android
```

### Issue: Firebase errors

**Solution:** Check that `.env` file exists with Firebase credentials:
```env
EXPO_PUBLIC_FIREBASE_API_KEY=AIzaSyBaO5jbnkE2IBLlaOLOeglmDcYHqxuF1Dg
EXPO_PUBLIC_FIREBASE_PROJECT_ID=family-safety-6617e
```

### Issue: Map not loading

**Solution:** Verify Mapbox token in `.env`:
```env
EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN=pk.eyJ1Ijoic2FsdXViaGFpIiwiYSI6ImNta3BsZ3hhYTBpYTkzaHNhd3Fta3luemoifQ.wU6Rc_wE51_vVTxVTuA1ZQ
```

---

## 📱 Testing on Multiple Devices

### Test Family Features:

1. **Device 1**: Create account → Create family group → Note invite code
2. **Device 2**: Create different account → Join with invite code
3. **Both devices**: Grant location permission
4. **Device 1**: See Device 2's location on map
5. **Device 2**: Press SOS button
6. **Device 1**: Receive SOS notification

---

## 🔧 Development Tips

### Hot Reload

When you save a file, the app automatically reloads! 🔄

### DevTools

- **Shake device** or press `Ctrl+M` (Android) / `Cmd+D` (iOS)
- Access:
  - Reload
  - Debug Remote JS
  - Show Performance Monitor
  - Show Inspector

### Viewing Logs

In PowerShell terminal, you'll see:
```
LOG  Firebase initialized successfully
LOG  Location updated for user123
LOG  SOS alert sent
```

### Debug Firebase

Go to: https://console.firebase.google.com/u/0/project/family-safety-6617e/database/family-safety-6617e-default-rtdb/data

You can see real-time data updates!

---

## 📂 Project Structure

```
familytracker/
├── App.tsx                 ← Main app entry
├── src/
│   ├── screens/           ← All app screens
│   │   ├── LoginScreen.tsx
│   │   ├── DashboardScreen.tsx
│   │   └── ...
│   ├── services/          ← Business logic
│   │   ├── auth.service.ts
│   │   ├── location.service.ts
│   │   └── ...
│   ├── store/             ← State management
│   └── types/             ← TypeScript types
├── .env                   ← Environment variables
├── package.json           ← Dependencies
└── app.json              ← Expo configuration
```

---

## 🎨 Customization

### Change App Name

Edit `app.json`:
```json
{
  "expo": {
    "name": "Your App Name",
    "slug": "your-app-slug"
  }
}
```

### Change Colors

Edit screen files, look for colors like:
- Primary: `#6366f1` (indigo)
- Success: `#10b981` (green)
- Danger: `#ef4444` (red)

### Add New Screen

1. Create `src/screens/NewScreen.tsx`
2. Add to `App.tsx` navigation:
   ```typescript
   <Stack.Screen name="NewScreen" component={NewScreen} />
   ```

---

## 📚 Next Steps

- Read [README.md](./README.md) for full feature list
- Check [DOCUMENTATION.md](./DOCUMENTATION.md) for API reference
- Review [DEPLOYMENT.md](./DEPLOYMENT.md) for production setup
- Study [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) for data structure

---

## 🆘 Getting Help

### Documentation
- **Expo Docs**: https://docs.expo.dev
- **React Native**: https://reactnative.dev
- **Firebase**: https://firebase.google.com/docs

### Community
- **Expo Forums**: https://forums.expo.dev
- **Stack Overflow**: Tag `expo` or `react-native`
- **Discord**: Expo community server

### Common Questions

**Q: Can I use this for production?**
A: Yes, but review security settings and get your own API keys.

**Q: How do I add more features?**
A: Follow the existing service pattern in `src/services/`

**Q: Is it free to use?**
A: Development is free. Production may incur Firebase/Stripe costs.

**Q: Can I customize the UI?**
A: Absolutely! All styles are in StyleSheet objects in each screen.

---

## 🎉 Success Checklist

- [ ] App running on device/emulator
- [ ] Can create account
- [ ] Can create/join family group
- [ ] Location shows on map
- [ ] SOS button works
- [ ] Can backup contacts
- [ ] Understand project structure
- [ ] Know where to find docs

---

## 💡 Pro Tips

1. **Use VSCode**: Best IDE for React Native
2. **Install Extensions**:
   - ES7+ React/Redux snippets
   - Prettier - Code formatter
   - ESLint
3. **Enable Format on Save** in VSCode settings
4. **Use TypeScript**: It catches errors early
5. **Test on Real Devices**: Emulators miss some issues

---

## 🚀 You're Ready!

Everything is set up and ready to go. Start building amazing features!

**Need help?** Check the troubleshooting section or documentation.

**Happy Coding! 🎊**

---

*Last updated: January 22, 2024*
