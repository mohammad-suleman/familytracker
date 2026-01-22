# Installation & Testing Instructions

## 🚀 Complete Setup Guide

Follow these steps to get your Family Shield app running.

---

## Step 1: Install Dependencies

Open PowerShell in the project directory and run:

```powershell
npm install
```

**Expected time**: 3-5 minutes

**What this does**:
- Installs React Native and Expo
- Installs Firebase SDK
- Installs navigation libraries
- Installs all other dependencies

---

## Step 2: Verify Installation

Check if everything installed correctly:

```powershell
npm run type-check
```

**Note**: You may see TypeScript errors about missing modules. This is normal - they'll resolve when you run the app.

---

## Step 3: Start the Development Server

```powershell
npm start
```

**What you'll see**:
```
Metro waiting on exp://192.168.x.x:8081
› Scan the QR code above with Expo Go (Android) or the Camera app (iOS)

› Web is waiting on http://localhost:8081

› Using Expo Go
› Press s │ switch to development build
```

---

## Step 4: Run on Your Device

### Option A: Physical Device (Recommended)

1. **Install Expo Go**:
   - Android: https://play.google.com/store/apps/details?id=host.exp.exponent
   - iOS: https://apps.apple.com/app/expo-go/id982107779

2. **Connect to same WiFi** as your computer

3. **Scan QR code**:
   - iOS: Use Camera app
   - Android: Use Expo Go app

### Option B: Android Emulator

1. Open Android Studio
2. Open AVD Manager
3. Start an emulator
4. In PowerShell:
   ```powershell
   npm run android
   ```

### Option C: Web Browser (Limited Features)

```powershell
npm run web
```

Opens at http://localhost:8081

---

## Step 5: Test Core Features

### 🔐 Test 1: Authentication

**Create Account:**
1. Tap "Sign Up"
2. Enter:
   - Name: `Test User 1`
   - Email: `test1@example.com`
   - Password: `password123`
3. Tap "Create Account"
4. ✅ Should show success message

**Sign In:**
1. Tap "Sign In"
2. Enter credentials
3. ✅ Should see dashboard with map

### 👥 Test 2: Family Group

**Create Group:**
1. Go to "Family" tab
2. Tap "Create Family Group"
3. Name: `Test Family`
4. ✅ Should show invite code (e.g., `ABC12XYZ`)

**Join Group (on second device):**
1. Create different account on Device 2
2. Go to "Family" tab
3. Tap "Join with Code"
4. Enter invite code from Device 1
5. ✅ Should see family members list

### 🗺️ Test 3: Location Tracking

**Grant Permission:**
1. On dashboard, allow location permission
2. ✅ Map should show your location
3. ✅ Blue dot appears on map

**Background Tracking:**
1. Close app
2. Wait 2 minutes
3. Open Firebase Console: https://console.firebase.google.com/u/0/project/family-safety-6617e/database
4. Navigate to `locations/{userId}/history`
5. ✅ Should see location updates

### 🚨 Test 4: SOS Alert

**Send Alert:**
1. Tap red SOS button
2. Confirm alert
3. ✅ Success message appears

**Receive Alert (on Device 2):**
1. ✅ Push notification received
2. ✅ Alert appears in dashboard

### ☁️ Test 5: Backup

**Backup Contacts:**
1. Go to "Backup" tab
2. Tap "Contacts" card
3. Grant contacts permission
4. ✅ Success message
5. ✅ Storage usage updates

**Check Backup:**
1. Go to Firebase Console → Storage
2. Navigate to `backups/{userId}/contacts/`
3. ✅ Should see backed up file

### 💳 Test 6: Subscription

**View Plans:**
1. Tap "Premium" on dashboard
2. ✅ See 4 subscription tiers

**Mock Subscribe:**
1. Tap "Subscribe" on 80GB plan
2. Confirm
3. ✅ Success message
4. ✅ Current plan updates

---

## Step 6: Verify Firebase Integration

### Check Realtime Database

1. Go to: https://console.firebase.google.com/u/0/project/family-safety-6617e/database/family-safety-6617e-default-rtdb/data

2. Verify these nodes exist:
   - ✅ `/users/{userId}`
   - ✅ `/familyGroups/{groupId}`
   - ✅ `/locations/{userId}`
   - ✅ `/subscriptions/{userId}`

### Check Authentication

1. Go to: https://console.firebase.google.com/u/0/project/family-safety-6617e/authentication/users

2. ✅ Should see test accounts created

### Check Storage

1. Go to: https://console.firebase.google.com/u/0/project/family-safety-6617e/storage

2. ✅ Should see `backups/` folder with user data

---

## Common Issues & Solutions

### Issue: npm install fails

**Solution:**
```powershell
# Clear cache and reinstall
npm cache clean --force
rm -r node_modules
rm package-lock.json
npm install
```

### Issue: "Cannot connect to Metro"

**Solution:**
```powershell
# Reset Metro bundler
npm start -- --reset-cache
```

### Issue: "Firebase not initialized"

**Solution:**
1. Check `.env` file exists in project root
2. Verify Firebase credentials are correct
3. Restart development server

### Issue: "Location permission denied"

**Solution:**
1. Go to device Settings → Apps → Expo Go
2. Grant location permissions (Allow all the time)
3. Restart app

### Issue: Map not showing

**Solution:**
1. Check Mapbox token in `.env`
2. Verify internet connection
3. Check console for errors

### Issue: Push notifications not working

**Solution:**
1. Grant notification permission
2. On iOS: Profile → Allow Notifications
3. On Android: Settings → Notifications → Enable

---

## Performance Testing

### Test Location Updates

**Expected behavior:**
- Updates every 60 seconds
- Updates every 50 meters moved
- Shows on map within 2 seconds

**Monitor:**
```powershell
# Watch console for logs
npm start
# Look for: "Location updated for user123"
```

### Test Real-time Sync

**Setup:**
1. Open app on Device 1
2. Open Firebase Console on computer
3. Manually update location in database

**Expected:**
- Device 1 sees update within 1 second
- No refresh needed (real-time)

---

## Security Testing

### Test Authentication

1. ✅ Cannot access app without login
2. ✅ Invalid credentials rejected
3. ✅ Password reset works
4. ✅ Email verification sent

### Test Data Access

1. ✅ User A cannot see User B's data
2. ✅ Family members can see each other's locations
3. ✅ Non-members cannot join without code
4. ✅ Only admin can remove members

---

## Build Testing

### Test Development Build

```powershell
eas build --profile development --platform android
```

**Expected:**
- Build completes in 5-10 minutes
- APK can be installed on device
- All features work

### Test Production Build

```powershell
eas build --profile production --platform android
```

**Expected:**
- Optimized build
- Smaller file size
- ProGuard enabled (Android)

---

## Monitoring & Debugging

### View Real-time Logs

In PowerShell where app is running:
```
LOG  Firebase initialized successfully
LOG  Location: {"latitude": 37.7749, "longitude": -122.4194}
LOG  SOS alert sent: alert_123
```

### Debug Firebase

1. Go to Firebase Console
2. Navigate to Realtime Database
3. Watch data update in real-time

### Debug Redux/Zustand

Add to any component:
```typescript
console.log(useAuthStore.getState());
console.log(useFamilyStore.getState());
```

### Check Network Requests

1. Shake device
2. Tap "Debug Remote JS"
3. Open Chrome DevTools
4. Go to Network tab

---

## Automated Testing (Future Enhancement)

### Unit Tests

```powershell
npm test
```

### E2E Tests (with Detox)

```powershell
npm run e2e:ios
npm run e2e:android
```

---

## Production Checklist

Before deploying to production:

### Code Quality
- [ ] All TypeScript errors resolved
- [ ] No console.log in production code
- [ ] Environment variables secured
- [ ] API keys rotated

### Functionality
- [ ] All features tested on real devices
- [ ] Payment flow tested (test mode)
- [ ] Push notifications working
- [ ] Location tracking accurate
- [ ] Backup/restore functional

### Security
- [ ] Firebase security rules updated
- [ ] HTTPS only
- [ ] Input validation added
- [ ] Rate limiting configured
- [ ] Error messages don't leak info

### Performance
- [ ] App loads in < 3 seconds
- [ ] Location updates smooth
- [ ] No memory leaks
- [ ] Images optimized
- [ ] Bundle size < 50MB

### Legal
- [ ] Privacy policy written
- [ ] Terms of service created
- [ ] GDPR compliance verified
- [ ] Age restrictions set
- [ ] Data retention policy defined

---

## Success Criteria

### MVP (Minimum Viable Product)
- ✅ Users can sign up/login
- ✅ Users can create/join family groups
- ✅ Location tracking works
- ✅ SOS alerts functional
- ✅ Basic backup works

### Version 1.0
- ✅ All MVP features
- ✅ Subscription system
- ✅ Geofencing
- ✅ 2FA
- ✅ Biometric auth
- ✅ Remote wipe

### Future (v2.0)
- [ ] Video backup
- [ ] Chat feature
- [ ] Battery monitoring
- [ ] Driving analysis
- [ ] Smart home integration

---

## Support & Help

### Getting Help

1. **Check documentation**:
   - README.md
   - GETTING_STARTED.md
   - DOCUMENTATION.md

2. **Search common issues**:
   - Expo Forums: https://forums.expo.dev
   - Stack Overflow: Tag `expo` or `react-native`

3. **Check logs**:
   - PowerShell terminal
   - Firebase Console
   - Device logs (logcat/Xcode)

---

## 🎉 Congratulations!

If all tests pass, you're ready to:
1. Customize the app
2. Add your branding
3. Build for production
4. Submit to app stores

**Next:** Read `DEPLOYMENT.md` for publishing instructions.

---

*Happy building! 🚀*
