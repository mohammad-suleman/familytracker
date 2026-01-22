# 📚 API Documentation

## Table of Contents

1. [Authentication API](#authentication-api)
2. [Location API](#location-api)
3. [Family Management API](#family-management-api)
4. [Backup & Storage API](#backup--storage-api)
5. [Subscription API](#subscription-api)
6. [SOS Alert API](#sos-alert-api)

---

## Authentication API

### AuthService

#### `signUp(email, password, displayName)`
Create a new user account.

**Parameters:**
- `email` (string): User's email address
- `password` (string): Password (min 6 characters)
- `displayName` (string): User's display name

**Returns:** `Promise<User>`

**Throws:** Error if signup fails

```typescript
const user = await AuthService.signUp(
  'user@example.com',
  'password123',
  'John Doe'
);
```

#### `signIn(email, password)`
Sign in existing user.

**Parameters:**
- `email` (string): User's email
- `password` (string): User's password

**Returns:** `Promise<User>`

```typescript
const user = await AuthService.signIn('user@example.com', 'password123');
```

#### `signInWithGoogle(idToken)`
Sign in with Google OAuth.

**Parameters:**
- `idToken` (string): Google ID token

**Returns:** `Promise<User>`

#### `signOut()`
Sign out current user.

**Returns:** `Promise<void>`

#### `resetPassword(email)`
Send password reset email.

**Parameters:**
- `email` (string): User's email

**Returns:** `Promise<void>`

#### `enable2FA(userId)`
Enable two-factor authentication.

**Parameters:**
- `userId` (string): User ID

**Returns:** `Promise<void>`

#### `enableBiometric()`
Enable biometric authentication.

**Returns:** `Promise<boolean>`

---

## Location API

### LocationService

#### `requestPermissions()`
Request location permissions from user.

**Returns:** `Promise<boolean>`

```typescript
const granted = await LocationService.requestPermissions();
```

#### `getCurrentLocation()`
Get current device location.

**Returns:** `Promise<Location>`

```typescript
const location = await LocationService.getCurrentLocation();
// { latitude: 37.7749, longitude: -122.4194, accuracy: 5, timestamp: 1234567890 }
```

#### `updateUserLocation(userId, location)`
Update user's location in Firebase.

**Parameters:**
- `userId` (string): User ID
- `location` (Location): Location object

**Returns:** `Promise<void>`

#### `getLocationHistory(userId, days)`
Get location history for specified number of days.

**Parameters:**
- `userId` (string): User ID
- `days` (number): Number of days (default: 7)

**Returns:** `Promise<Location[]>`

```typescript
const history = await LocationService.getLocationHistory('user123', 30);
```

#### `startBackgroundTracking(userId)`
Start background location tracking.

**Parameters:**
- `userId` (string): User ID

**Returns:** `Promise<void>`

#### `stopBackgroundTracking()`
Stop background location tracking.

**Returns:** `Promise<void>`

#### `createGeofence(geofence)`
Create a new geofence.

**Parameters:**
- `geofence` (Omit<Geofence, 'id'>): Geofence data

**Returns:** `Promise<string>` (geofence ID)

```typescript
const geofenceId = await LocationService.createGeofence({
  name: 'Home',
  latitude: 37.7749,
  longitude: -122.4194,
  radius: 100,
  createdBy: 'user123',
  familyGroupId: 'group456',
  active: true,
  notifyOnEnter: false,
  notifyOnExit: true
});
```

#### `getFamilyGeofences(familyGroupId)`
Get all geofences for a family group.

**Parameters:**
- `familyGroupId` (string): Family group ID

**Returns:** `Promise<Geofence[]>`

#### `subscribeToFamilyLocations(familyGroupId, callback)`
Subscribe to real-time location updates for family members.

**Parameters:**
- `familyGroupId` (string): Family group ID
- `callback` (Function): Callback function `(userId, location) => void`

**Returns:** `() => void` (unsubscribe function)

```typescript
const unsubscribe = LocationService.subscribeToFamilyLocations(
  'group456',
  (userId, location) => {
    console.log(`User ${userId} is at`, location);
  }
);

// Later: unsubscribe()
```

---

## Family Management API

### FamilyService

#### `createFamilyGroup(name, adminId)`
Create a new family group.

**Parameters:**
- `name` (string): Group name
- `adminId` (string): Admin user ID

**Returns:** `Promise<FamilyGroup>`

```typescript
const group = await FamilyService.createFamilyGroup('Smith Family', 'user123');
// Returns: { id, name, adminId, members, inviteCode, createdAt }
```

#### `joinFamilyGroup(userId, inviteCode)`
Join existing family group using invite code.

**Parameters:**
- `userId` (string): User ID
- `inviteCode` (string): 8-character invite code

**Returns:** `Promise<FamilyGroup>`

```typescript
const group = await FamilyService.joinFamilyGroup('user456', 'ABC12XYZ');
```

#### `getFamilyGroup(groupId)`
Get family group details.

**Parameters:**
- `groupId` (string): Group ID

**Returns:** `Promise<FamilyGroup | null>`

#### `getFamilyMembers(groupId)`
Get all members of a family group.

**Parameters:**
- `groupId` (string): Group ID

**Returns:** `Promise<User[]>`

#### `removeMember(groupId, memberId, adminId)`
Remove a member from family group (admin only).

**Parameters:**
- `groupId` (string): Group ID
- `memberId` (string): Member to remove
- `adminId` (string): Admin performing action

**Returns:** `Promise<void>`

#### `leaveFamilyGroup(groupId, userId)`
Leave a family group (members only, not admin).

**Parameters:**
- `groupId` (string): Group ID
- `userId` (string): User ID

**Returns:** `Promise<void>`

#### `transferAdmin(groupId, currentAdminId, newAdminId)`
Transfer admin role to another member.

**Parameters:**
- `groupId` (string): Group ID
- `currentAdminId` (string): Current admin
- `newAdminId` (string): New admin

**Returns:** `Promise<void>`

---

## Backup & Storage API

### BackupService

#### `backupContacts(userId)`
Backup device contacts to cloud.

**Parameters:**
- `userId` (string): User ID

**Returns:** `Promise<void>`

```typescript
await BackupService.backupContacts('user123');
```

#### `restoreContacts(userId)`
Restore contacts from cloud backup.

**Parameters:**
- `userId` (string): User ID

**Returns:** `Promise<void>`

#### `backupPhotos(userId, limit)`
Backup photos to cloud.

**Parameters:**
- `userId` (string): User ID
- `limit` (number): Max number of photos (default: 50)

**Returns:** `Promise<void>`

#### `getStorageUsage(userId)`
Get current storage usage statistics.

**Parameters:**
- `userId` (string): User ID

**Returns:** `Promise<StorageUsage>`

```typescript
const usage = await BackupService.getStorageUsage('user123');
// {
//   userId: 'user123',
//   totalUsed: 1073741824,      // bytes
//   totalLimit: 21474836480,    // bytes
//   contactsSize: 10485760,
//   photosSize: 1063256064,
//   videosSize: 0,
//   filesSize: 0
// }
```

#### `remoteWipeData(userId)`
Permanently delete all backed up data (DANGEROUS).

**Parameters:**
- `userId` (string): User ID

**Returns:** `Promise<void>`

#### `restoreAllData(userId)`
Restore all backed up data.

**Parameters:**
- `userId` (string): User ID

**Returns:** `Promise<void>`

---

## Subscription API

### SubscriptionService

#### `getUserSubscription(userId)`
Get user's current subscription.

**Parameters:**
- `userId` (string): User ID

**Returns:** `Promise<Subscription | null>`

```typescript
const subscription = await SubscriptionService.getUserSubscription('user123');
// {
//   userId: 'user123',
//   plan: '80gb',
//   status: 'active',
//   storageLimit: 85899345920,
//   price: 10,
//   startDate: 1234567890,
//   endDate: 1237159890,
//   autoRenew: true
// }
```

#### `createSubscription(userId, plan, stripeSubscriptionId?)`
Create or upgrade subscription.

**Parameters:**
- `userId` (string): User ID
- `plan` ('40gb' | '60gb' | '80gb'): Subscription plan
- `stripeSubscriptionId` (string, optional): Stripe subscription ID

**Returns:** `Promise<Subscription>`

```typescript
const subscription = await SubscriptionService.createSubscription(
  'user123',
  '80gb',
  'sub_1234567890'
);
```

#### `cancelSubscription(userId)`
Cancel user's subscription.

**Parameters:**
- `userId` (string): User ID

**Returns:** `Promise<void>`

#### `checkSubscriptionStatus(userId)`
Check if subscription is active/expired.

**Parameters:**
- `userId` (string): User ID

**Returns:** `Promise<boolean>`

#### `getStorageLimit(userId)`
Get user's storage limit based on subscription.

**Parameters:**
- `userId` (string): User ID

**Returns:** `Promise<number>` (bytes)

#### `canUpload(userId, fileSize)`
Check if user has enough storage for upload.

**Parameters:**
- `userId` (string): User ID
- `fileSize` (number): File size in bytes

**Returns:** `Promise<boolean>`

---

## SOS Alert API

### SOSService

#### `initializeNotifications()`
Initialize push notification system.

**Returns:** `Promise<void>`

```typescript
await SOSService.initializeNotifications();
```

#### `sendSOSAlert(userId, userName, familyGroupId, location)`
Send emergency SOS alert to family.

**Parameters:**
- `userId` (string): User sending alert
- `userName` (string): User's display name
- `familyGroupId` (string): Family group ID
- `location` (Location): Current location

**Returns:** `Promise<string>` (alert ID)

```typescript
const alertId = await SOSService.sendSOSAlert(
  'user123',
  'John Doe',
  'group456',
  { latitude: 37.7749, longitude: -122.4194, accuracy: 5, timestamp: Date.now() }
);
```

#### `acknowledgeAlert(alertId, userId)`
Acknowledge that you've seen the SOS alert.

**Parameters:**
- `alertId` (string): Alert ID
- `userId` (string): User acknowledging

**Returns:** `Promise<void>`

#### `getActiveFamilyAlerts(familyGroupId)`
Get all active SOS alerts for family (last 24 hours).

**Parameters:**
- `familyGroupId` (string): Family group ID

**Returns:** `Promise<SOSAlert[]>`

```typescript
const alerts = await SOSService.getActiveFamilyAlerts('group456');
```

---

## Data Types

### User
```typescript
interface User {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  phoneNumber?: string;
  emailVerified: boolean;
  createdAt: string;
  familyGroupId?: string;
  role?: 'admin' | 'member';
  twoFactorEnabled?: boolean;
}
```

### Location
```typescript
interface Location {
  latitude: number;
  longitude: number;
  accuracy: number;
  altitude?: number;
  heading?: number;
  speed?: number;
  timestamp: number;
}
```

### FamilyGroup
```typescript
interface FamilyGroup {
  id: string;
  name: string;
  adminId: string;
  members: string[];
  createdAt: string;
  inviteCode?: string;
}
```

### Geofence
```typescript
interface Geofence {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radius: number;
  createdBy: string;
  familyGroupId: string;
  active: boolean;
  notifyOnEnter: boolean;
  notifyOnExit: boolean;
}
```

### Subscription
```typescript
interface Subscription {
  userId: string;
  plan: 'free' | '40gb' | '60gb' | '80gb';
  status: 'active' | 'cancelled' | 'expired';
  storageLimit: number;
  price: number;
  startDate: number;
  endDate: number;
  autoRenew: boolean;
  stripeSubscriptionId?: string;
}
```

### SOSAlert
```typescript
interface SOSAlert {
  id: string;
  userId: string;
  userName: string;
  location: Location;
  timestamp: number;
  familyGroupId: string;
  acknowledged: boolean;
  acknowledgedBy?: string[];
}
```

---

## Error Handling

All API methods throw errors that should be caught:

```typescript
try {
  await AuthService.signIn(email, password);
} catch (error) {
  console.error('Login failed:', error.message);
  // Handle error appropriately
}
```

## Rate Limiting

Firebase has built-in rate limiting. Consider implementing:
- Debouncing for location updates
- Caching for frequently accessed data
- Batch operations where possible

## Best Practices

1. **Always check permissions** before accessing location or contacts
2. **Handle offline scenarios** with proper error messages
3. **Implement retry logic** for network failures
4. **Cache user data** to reduce Firebase reads
5. **Validate input** before making API calls
6. **Use TypeScript** for type safety
