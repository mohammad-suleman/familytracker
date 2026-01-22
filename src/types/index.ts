export interface User {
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

export interface FamilyGroup {
  id: string;
  name: string;
  adminId: string;
  members: string[];
  createdAt: string;
  inviteCode?: string;
}

export interface Location {
  latitude: number;
  longitude: number;
  accuracy: number;
  altitude?: number;
  heading?: number;
  speed?: number;
  timestamp: number;
}

export interface LocationHistory {
  userId: string;
  locations: Location[];
  lastUpdated: number;
}

export interface Geofence {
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

export interface BackupMetadata {
  userId: string;
  type: 'contacts' | 'photos' | 'videos' | 'files';
  fileName: string;
  fileSize: number;
  storagePath: string;
  encryptionKey?: string;
  uploadedAt: number;
  lastModified: number;
}

export interface StorageUsage {
  userId: string;
  totalUsed: number;
  totalLimit: number;
  contactsSize: number;
  photosSize: number;
  videosSize: number;
  filesSize: number;
}

export interface Subscription {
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

export interface SOSAlert {
  id: string;
  userId: string;
  userName: string;
  location: Location;
  timestamp: number;
  familyGroupId: string;
  acknowledged: boolean;
  acknowledgedBy?: string[];
}

export interface DeviceInfo {
  userId: string;
  deviceId: string;
  deviceName: string;
  platform: 'ios' | 'android';
  lastActive: number;
  isLocked: boolean;
  remoteWipeRequested: boolean;
}
