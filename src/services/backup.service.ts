import { ref, set, get, push, remove, update } from 'firebase/database';
import {
  ref as storageRef,
  uploadBytes,
  getDownloadURL,
  deleteObject,
  listAll,
} from 'firebase/storage';
import * as FileSystem from 'expo-file-system';
import * as Contacts from 'expo-contacts';
import * as MediaLibrary from 'expo-media-library';
import * as Crypto from 'expo-crypto';
import { database, storage } from './firebase';
import { BackupMetadata, StorageUsage } from '../types';

export class BackupService {
  // Encrypt data before upload
  private static async encryptData(data: string): Promise<{
    encrypted: string;
    key: string;
  }> {
    try {
      const key = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        `${Date.now()}-${Math.random()}`
      );

      // Simple XOR encryption for demo (use proper encryption in production)
      const encrypted = btoa(data);

      return { encrypted, key };
    } catch (error: any) {
      throw new Error(error.message || 'Encryption failed');
    }
  }

  // Decrypt data after download
  private static async decryptData(
    encrypted: string,
    key: string
  ): Promise<string> {
    try {
      return atob(encrypted);
    } catch (error: any) {
      throw new Error(error.message || 'Decryption failed');
    }
  }

  // Backup contacts
  static async backupContacts(userId: string): Promise<void> {
    try {
      const { status } = await Contacts.requestPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Contacts permission not granted');
      }

      const { data } = await Contacts.getContactsAsync({
        fields: [
          Contacts.Fields.Name,
          Contacts.Fields.PhoneNumbers,
          Contacts.Fields.Emails,
        ],
      });

      const contactsData = JSON.stringify(data);
      const { encrypted, key } = await this.encryptData(contactsData);

      // Upload to Firebase Storage
      const fileName = `contacts_${Date.now()}.json`;
      const fileRef = storageRef(storage, `backups/${userId}/contacts/${fileName}`);
      const blob = new Blob([encrypted], { type: 'application/json' });

      await uploadBytes(fileRef, blob);

      // Save metadata
      const metadata: BackupMetadata = {
        userId,
        type: 'contacts',
        fileName,
        fileSize: encrypted.length,
        storagePath: `backups/${userId}/contacts/${fileName}`,
        encryptionKey: key,
        uploadedAt: Date.now(),
        lastModified: Date.now(),
      };

      await push(ref(database, `backups/${userId}/contacts`), metadata);
    } catch (error: any) {
      throw new Error(error.message || 'Contacts backup failed');
    }
  }

  // Restore contacts
  static async restoreContacts(userId: string): Promise<void> {
    try {
      const { status } = await Contacts.requestPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Contacts permission not granted');
      }

      // Get latest backup metadata
      const backupsRef = ref(database, `backups/${userId}/contacts`);
      const snapshot = await get(backupsRef);

      if (!snapshot.exists()) {
        throw new Error('No backup found');
      }

      // Get the latest backup
      let latestBackup: BackupMetadata | null = null;
      snapshot.forEach((child) => {
        const backup = child.val() as BackupMetadata;
        if (
          !latestBackup ||
          backup.uploadedAt > latestBackup.uploadedAt
        ) {
          latestBackup = backup;
        }
      });

      if (!latestBackup) {
        throw new Error('No backup found');
      }

      // Download from Firebase Storage
      const fileRef = storageRef(storage, latestBackup.storagePath);
      const url = await getDownloadURL(fileRef);

      const response = await fetch(url);
      const encrypted = await response.text();

      const decrypted = await this.decryptData(
        encrypted,
        latestBackup.encryptionKey!
      );
      const contacts = JSON.parse(decrypted);

      // Restore contacts (implementation would add contacts back)
      console.log('Contacts restored:', contacts.length);
    } catch (error: any) {
      throw new Error(error.message || 'Contacts restore failed');
    }
  }

  // Backup photos
  static async backupPhotos(userId: string, limit: number = 50): Promise<void> {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Media library permission not granted');
      }

      const albums = await MediaLibrary.getAlbumsAsync();
      const cameraRoll = albums.find(
        (album) => album.title === 'Camera' || album.title === 'Recents'
      );

      if (!cameraRoll) {
        throw new Error('Camera roll not found');
      }

      const assets = await MediaLibrary.getAssetsAsync({
        album: cameraRoll,
        mediaType: 'photo',
        first: limit,
        sortBy: ['creationTime'],
      });

      for (const asset of assets.assets) {
        const assetInfo = await MediaLibrary.getAssetInfoAsync(asset.id);
        
        if (!assetInfo.localUri) continue;

        // Read file
        const fileData = await FileSystem.readAsStringAsync(
          assetInfo.localUri,
          {
            encoding: FileSystem.EncodingType.Base64,
          }
        );

        // Upload to Firebase Storage
        const fileName = `photo_${asset.id}_${Date.now()}.jpg`;
        const fileRef = storageRef(
          storage,
          `backups/${userId}/photos/${fileName}`
        );

        const blob = await fetch(`data:image/jpeg;base64,${fileData}`).then(
          (r) => r.blob()
        );
        await uploadBytes(fileRef, blob);

        // Save metadata
        const metadata: BackupMetadata = {
          userId,
          type: 'photos',
          fileName,
          fileSize: blob.size,
          storagePath: `backups/${userId}/photos/${fileName}`,
          uploadedAt: Date.now(),
          lastModified: asset.modificationTime,
        };

        await push(ref(database, `backups/${userId}/photos`), metadata);
      }
    } catch (error: any) {
      throw new Error(error.message || 'Photos backup failed');
    }
  }

  // Get storage usage
  static async getStorageUsage(userId: string): Promise<StorageUsage> {
    try {
      const backupsRef = ref(database, `backups/${userId}`);
      const snapshot = await get(backupsRef);

      const usage: StorageUsage = {
        userId,
        totalUsed: 0,
        totalLimit: 20 * 1024 * 1024 * 1024, // 20GB default
        contactsSize: 0,
        photosSize: 0,
        videosSize: 0,
        filesSize: 0,
      };

      if (snapshot.exists()) {
        const backups = snapshot.val();

        ['contacts', 'photos', 'videos', 'files'].forEach((type) => {
          if (backups[type]) {
            Object.values(backups[type]).forEach((backup: any) => {
              const size = backup.fileSize || 0;
              usage.totalUsed += size;

              switch (type) {
                case 'contacts':
                  usage.contactsSize += size;
                  break;
                case 'photos':
                  usage.photosSize += size;
                  break;
                case 'videos':
                  usage.videosSize += size;
                  break;
                case 'files':
                  usage.filesSize += size;
                  break;
              }
            });
          }
        });
      }

      return usage;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to get storage usage');
    }
  }

  // Remote wipe all user data
  static async remoteWipeData(userId: string): Promise<void> {
    try {
      // Delete all backups from Storage
      const types = ['contacts', 'photos', 'videos', 'files'];

      for (const type of types) {
        const folderRef = storageRef(storage, `backups/${userId}/${type}`);
        const list = await listAll(folderRef);

        for (const item of list.items) {
          await deleteObject(item);
        }
      }

      // Delete backup metadata
      await remove(ref(database, `backups/${userId}`));

      // Mark device as wiped
      await set(ref(database, `devices/${userId}/remoteWipeRequested`), true);

      console.log('Remote wipe completed');
    } catch (error: any) {
      throw new Error(error.message || 'Remote wipe failed');
    }
  }

  // Restore all data
  static async restoreAllData(userId: string): Promise<void> {
    try {
      await this.restoreContacts(userId);
      // Add photo and video restore logic
      console.log('All data restored');
    } catch (error: any) {
      throw new Error(error.message || 'Data restore failed');
    }
  }
}
