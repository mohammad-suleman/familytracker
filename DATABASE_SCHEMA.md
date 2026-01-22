# Database Schema

## Firebase Realtime Database Structure

### Overview

The database uses a denormalized structure optimized for Firebase Realtime Database queries and real-time updates.

---

## Collections

### `/users/{userId}`

Stores user profile information.

```json
{
  "users": {
    "uid_123abc": {
      "uid": "uid_123abc",
      "email": "john@example.com",
      "displayName": "John Doe",
      "photoURL": "https://...",
      "phoneNumber": "+1234567890",
      "emailVerified": true,
      "createdAt": "2024-01-22T10:00:00.000Z",
      "familyGroupId": "group_456def",
      "role": "admin",
      "twoFactorEnabled": false
    }
  }
}
```

**Fields:**
- `uid` (string, required): Unique user identifier from Firebase Auth
- `email` (string, required): User's email address
- `displayName` (string, optional): User's display name
- `photoURL` (string, optional): Profile picture URL
- `phoneNumber` (string, optional): Phone number with country code
- `emailVerified` (boolean, required): Email verification status
- `createdAt` (string, required): ISO 8601 timestamp
- `familyGroupId` (string, optional): Reference to family group
- `role` (enum, optional): `"admin"` or `"member"`
- `twoFactorEnabled` (boolean, optional): 2FA status

**Indexes:**
- `email`: For user lookup
- `familyGroupId`: For family queries

**Security Rules:**
```json
{
  "users": {
    "$uid": {
      ".read": "auth != null && auth.uid == $uid",
      ".write": "auth != null && auth.uid == $uid",
      ".validate": "newData.hasChildren(['uid', 'email', 'createdAt'])"
    }
  }
}
```

---

### `/familyGroups/{groupId}`

Stores family group information.

```json
{
  "familyGroups": {
    "group_456def": {
      "id": "group_456def",
      "name": "Smith Family",
      "adminId": "uid_123abc",
      "members": ["uid_123abc", "uid_789ghi", "uid_101jkl"],
      "createdAt": "2024-01-22T10:00:00.000Z",
      "inviteCode": "ABC12XYZ"
    }
  }
}
```

**Fields:**
- `id` (string, required): Unique group identifier
- `name` (string, required): Family group name
- `adminId` (string, required): User ID of group admin
- `members` (array<string>, required): Array of member user IDs
- `createdAt` (string, required): ISO 8601 timestamp
- `inviteCode` (string, required): 8-character uppercase code

**Constraints:**
- Invite code must be unique
- Admin must be in members array
- Members array max: 10 users

---

### `/locations/{userId}`

Stores user location data.

```json
{
  "locations": {
    "uid_123abc": {
      "current": {
        "latitude": 37.7749,
        "longitude": -122.4194,
        "accuracy": 5,
        "altitude": 10,
        "heading": 180,
        "speed": 0,
        "timestamp": 1705924800000
      },
      "history": {
        "loc_001": {
          "latitude": 37.7749,
          "longitude": -122.4194,
          "accuracy": 5,
          "timestamp": 1705924800000
        },
        "loc_002": { "...": "..." }
      }
    }
  }
}
```

**Fields (Location object):**
- `latitude` (number, required): -90 to 90
- `longitude` (number, required): -180 to 180
- `accuracy` (number, required): Accuracy in meters
- `altitude` (number, optional): Meters above sea level
- `heading` (number, optional): Direction in degrees (0-360)
- `speed` (number, optional): Speed in m/s
- `timestamp` (number, required): Unix timestamp in milliseconds

**Retention:**
- History older than 30 days is automatically purged

---

### `/geofences/{geofenceId}`

Stores geofence zones.

```json
{
  "geofences": {
    "fence_789xyz": {
      "id": "fence_789xyz",
      "name": "Home",
      "latitude": 37.7749,
      "longitude": -122.4194,
      "radius": 100,
      "createdBy": "uid_123abc",
      "familyGroupId": "group_456def",
      "active": true,
      "notifyOnEnter": false,
      "notifyOnExit": true
    }
  }
}
```

**Fields:**
- `id` (string, required): Unique fence identifier
- `name` (string, required): Geofence name
- `latitude` (number, required): Center latitude
- `longitude` (number, required): Center longitude
- `radius` (number, required): Radius in meters (10-5000)
- `createdBy` (string, required): User ID of creator
- `familyGroupId` (string, required): Associated family group
- `active` (boolean, required): Enable/disable fence
- `notifyOnEnter` (boolean, required): Trigger on entry
- `notifyOnExit` (boolean, required): Trigger on exit

---

### `/sosAlerts/{alertId}`

Stores emergency SOS alerts.

```json
{
  "sosAlerts": {
    "alert_111aaa": {
      "id": "alert_111aaa",
      "userId": "uid_123abc",
      "userName": "John Doe",
      "location": {
        "latitude": 37.7749,
        "longitude": -122.4194,
        "accuracy": 5,
        "timestamp": 1705924800000
      },
      "timestamp": 1705924800000,
      "familyGroupId": "group_456def",
      "acknowledged": true,
      "acknowledgedBy": ["uid_789ghi", "uid_101jkl"]
    }
  }
}
```

**Fields:**
- `id` (string, required): Unique alert identifier
- `userId` (string, required): User who sent alert
- `userName` (string, required): Display name
- `location` (Location, required): Location when alert sent
- `timestamp` (number, required): Unix timestamp
- `familyGroupId` (string, required): Target family group
- `acknowledged` (boolean, required): Any acknowledgment
- `acknowledgedBy` (array<string>, optional): User IDs who acknowledged

**Retention:**
- Alerts older than 7 days are archived

---

### `/backups/{userId}/{type}/{backupId}`

Stores backup metadata (actual files in Cloud Storage).

```json
{
  "backups": {
    "uid_123abc": {
      "contacts": {
        "backup_001": {
          "userId": "uid_123abc",
          "type": "contacts",
          "fileName": "contacts_1705924800.json",
          "fileSize": 524288,
          "storagePath": "backups/uid_123abc/contacts/contacts_1705924800.json",
          "encryptionKey": "sha256_hash_here",
          "uploadedAt": 1705924800000,
          "lastModified": 1705924800000
        }
      },
      "photos": {
        "backup_002": { "...": "..." }
      },
      "videos": {},
      "files": {}
    }
  }
}
```

**Fields:**
- `userId` (string, required): Owner user ID
- `type` (enum, required): `"contacts"`, `"photos"`, `"videos"`, `"files"`
- `fileName` (string, required): Original filename
- `fileSize` (number, required): Size in bytes
- `storagePath` (string, required): Firebase Storage path
- `encryptionKey` (string, optional): Encryption key hash
- `uploadedAt` (number, required): Upload timestamp
- `lastModified` (number, required): File modification timestamp

---

### `/subscriptions/{userId}`

Stores subscription information.

```json
{
  "subscriptions": {
    "uid_123abc": {
      "userId": "uid_123abc",
      "plan": "80gb",
      "status": "active",
      "storageLimit": 85899345920,
      "price": 10,
      "startDate": 1705924800000,
      "endDate": 1708516800000,
      "autoRenew": true,
      "stripeSubscriptionId": "sub_1234567890"
    }
  }
}
```

**Fields:**
- `userId` (string, required): User identifier
- `plan` (enum, required): `"free"`, `"40gb"`, `"60gb"`, `"80gb"`
- `status` (enum, required): `"active"`, `"cancelled"`, `"expired"`
- `storageLimit` (number, required): Limit in bytes
- `price` (number, required): Price in USD
- `startDate` (number, required): Subscription start timestamp
- `endDate` (number, required): Subscription end timestamp
- `autoRenew` (boolean, required): Auto-renewal status
- `stripeSubscriptionId` (string, optional): Stripe reference

**Plan Storage Limits:**
- `free`: 21,474,836,480 bytes (20 GB)
- `40gb`: 42,949,672,960 bytes (40 GB)
- `60gb`: 64,424,509,440 bytes (60 GB)
- `80gb`: 85,899,345,920 bytes (80 GB)

---

### `/devices/{userId}`

Stores device information for remote wipe.

```json
{
  "devices": {
    "uid_123abc": {
      "userId": "uid_123abc",
      "deviceId": "device_unique_id",
      "deviceName": "iPhone 14 Pro",
      "platform": "ios",
      "lastActive": 1705924800000,
      "isLocked": false,
      "remoteWipeRequested": false
    }
  }
}
```

**Fields:**
- `userId` (string, required): User identifier
- `deviceId` (string, required): Unique device ID
- `deviceName` (string, required): Human-readable name
- `platform` (enum, required): `"ios"` or `"android"`
- `lastActive` (number, required): Last activity timestamp
- `isLocked` (boolean, required): Device lock status
- `remoteWipeRequested` (boolean, required): Wipe flag

---

## Relationships

```
User (1) ──── (1) Subscription
User (N) ──── (1) FamilyGroup
User (1) ──── (N) Location
User (1) ──── (N) Backup
User (1) ──── (N) Device
FamilyGroup (1) ──── (N) Geofence
FamilyGroup (1) ──── (N) SOSAlert
```

---

## Indexes

### Recommended Indexes

1. **Users by email**: `/users` ordered by `email`
2. **Users by family**: `/users` ordered by `familyGroupId`
3. **Locations by timestamp**: `/locations/{userId}/history` ordered by `timestamp`
4. **SOS alerts by family**: `/sosAlerts` ordered by `familyGroupId`
5. **SOS alerts by time**: `/sosAlerts` ordered by `timestamp`

---

## Data Retention Policy

| Collection | Retention | Archive Strategy |
|------------|-----------|------------------|
| Users | Permanent | Delete on account deletion |
| FamilyGroups | Permanent | Delete when empty |
| Locations (current) | Until updated | Overwrite |
| Locations (history) | 30 days | Auto-delete via Cloud Function |
| Geofences | Until deleted | Manual deletion |
| SOSAlerts | 7 days | Archive to Cloud Storage |
| Backups | Until subscription ends | Delete on cancellation |
| Subscriptions | Permanent | Needed for billing history |
| Devices | 90 days inactive | Auto-delete |

---

## Migration Scripts

### Initial Setup

```javascript
// Cloud Function to initialize user data
exports.onUserCreate = functions.auth.user().onCreate(async (user) => {
  await admin.database().ref(`users/${user.uid}`).set({
    uid: user.uid,
    email: user.email,
    emailVerified: user.emailVerified,
    createdAt: new Date().toISOString(),
    role: 'member',
    twoFactorEnabled: false
  });
  
  // Create default subscription
  await admin.database().ref(`subscriptions/${user.uid}`).set({
    userId: user.uid,
    plan: 'free',
    status: 'active',
    storageLimit: 21474836480,
    price: 0,
    startDate: Date.now(),
    endDate: Date.now() + (365 * 24 * 60 * 60 * 1000),
    autoRenew: false
  });
});
```

### Cleanup Script

```javascript
// Cloud Function to clean old data
exports.dailyCleanup = functions.pubsub.schedule('0 2 * * *')
  .timeZone('America/Los_Angeles')
  .onRun(async (context) => {
    const now = Date.now();
    const thirtyDaysAgo = now - (30 * 24 * 60 * 60 * 1000);
    
    // Clean location history
    const locationsRef = admin.database().ref('locations');
    const snapshot = await locationsRef.once('value');
    
    snapshot.forEach((userSnapshot) => {
      const history = userSnapshot.child('history').val();
      if (history) {
        Object.entries(history).forEach(([key, loc]) => {
          if (loc.timestamp < thirtyDaysAgo) {
            userSnapshot.ref.child(`history/${key}`).remove();
          }
        });
      }
    });
  });
```

---

## Backup Strategy

### Database Backups

1. **Firebase Automatic Backups**: Enabled daily
2. **Manual Exports**: Weekly to Cloud Storage
3. **Retention**: Keep 30 days of backups

### Disaster Recovery

1. Export schema: `firebase database:get / > backup.json`
2. Restore: `firebase database:set / backup.json`
3. RTO: 4 hours
4. RPO: 24 hours
