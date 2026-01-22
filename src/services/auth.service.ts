import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  sendEmailVerification,
  GoogleAuthProvider,
  signInWithCredential,
  UserCredential,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
} from 'firebase/auth';
import { ref, set, get, update } from 'firebase/database';
import { auth, database } from './firebase';
import { User } from '../types';
import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';

export class AuthService {
  // Sign up with email and password
  static async signUp(
    email: string,
    password: string,
    displayName: string
  ): Promise<User> {
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const { user } = userCredential;

      // Update profile with display name
      await updateProfile(user, { displayName });

      // Send verification email
      await sendEmailVerification(user);

      // Create user document in database
      const userData: User = {
        uid: user.uid,
        email: user.email!,
        displayName,
        emailVerified: user.emailVerified,
        createdAt: new Date().toISOString(),
        role: 'member',
        twoFactorEnabled: false,
      };

      await set(ref(database, `users/${user.uid}`), userData);

      return userData;
    } catch (error: any) {
      throw new Error(error.message || 'Sign up failed');
    }
  }

  // Sign in with email and password
  static async signIn(email: string, password: string): Promise<User> {
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
      const { user } = userCredential;

      // Fetch user data from database
      const userRef = ref(database, `users/${user.uid}`);
      const snapshot = await get(userRef);

      if (snapshot.exists()) {
        return snapshot.val() as User;
      } else {
        throw new Error('User data not found');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Sign in failed');
    }
  }

  // Sign in with Google
  static async signInWithGoogle(idToken: string): Promise<User> {
    try {
      const credential = GoogleAuthProvider.credential(idToken);
      const userCredential = await signInWithCredential(auth, credential);
      const { user } = userCredential;

      // Check if user exists in database
      const userRef = ref(database, `users/${user.uid}`);
      const snapshot = await get(userRef);

      let userData: User;

      if (!snapshot.exists()) {
        // Create new user document
        userData = {
          uid: user.uid,
          email: user.email!,
          displayName: user.displayName || undefined,
          photoURL: user.photoURL || undefined,
          emailVerified: user.emailVerified,
          createdAt: new Date().toISOString(),
          role: 'member',
          twoFactorEnabled: false,
        };

        await set(userRef, userData);
      } else {
        userData = snapshot.val() as User;
      }

      return userData;
    } catch (error: any) {
      throw new Error(error.message || 'Google sign in failed');
    }
  }

  // Sign out
  static async signOut(): Promise<void> {
    try {
      await signOut(auth);
      // Clear secure storage
      await SecureStore.deleteItemAsync('biometric_enabled');
    } catch (error: any) {
      throw new Error(error.message || 'Sign out failed');
    }
  }

  // Reset password
  static async resetPassword(email: string): Promise<void> {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error: any) {
      throw new Error(error.message || 'Password reset failed');
    }
  }

  // Update user profile
  static async updateUserProfile(
    displayName?: string,
    photoURL?: string
  ): Promise<void> {
    try {
      const user = auth.currentUser;
      if (!user) throw new Error('No user logged in');

      await updateProfile(user, { displayName, photoURL });

      // Update database
      const updates: any = {};
      if (displayName) updates.displayName = displayName;
      if (photoURL) updates.photoURL = photoURL;

      await update(ref(database, `users/${user.uid}`), updates);
    } catch (error: any) {
      throw new Error(error.message || 'Profile update failed');
    }
  }

  // Change password
  static async changePassword(
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    try {
      const user = auth.currentUser;
      if (!user || !user.email) throw new Error('No user logged in');

      // Reauthenticate user
      const credential = EmailAuthProvider.credential(
        user.email,
        currentPassword
      );
      await reauthenticateWithCredential(user, credential);

      // Update password
      await updatePassword(user, newPassword);
    } catch (error: any) {
      throw new Error(error.message || 'Password change failed');
    }
  }

  // Enable 2FA
  static async enable2FA(userId: string): Promise<void> {
    try {
      await update(ref(database, `users/${userId}`), {
        twoFactorEnabled: true,
      });
    } catch (error: any) {
      throw new Error(error.message || '2FA enable failed');
    }
  }

  // Disable 2FA
  static async disable2FA(userId: string): Promise<void> {
    try {
      await update(ref(database, `users/${userId}`), {
        twoFactorEnabled: false,
      });
    } catch (error: any) {
      throw new Error(error.message || '2FA disable failed');
    }
  }

  // Enable biometric authentication
  static async enableBiometric(): Promise<boolean> {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      if (!compatible) {
        throw new Error('Biometric authentication not available');
      }

      const enrolled = await LocalAuthentication.isEnrolledAsync();
      if (!enrolled) {
        throw new Error('No biometric data enrolled');
      }

      await SecureStore.setItemAsync('biometric_enabled', 'true');
      return true;
    } catch (error: any) {
      throw new Error(error.message || 'Biometric enable failed');
    }
  }

  // Authenticate with biometric
  static async authenticateWithBiometric(): Promise<boolean> {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Authenticate to access Family Shield',
        fallbackLabel: 'Use password',
      });

      return result.success;
    } catch (error: any) {
      throw new Error(error.message || 'Biometric authentication failed');
    }
  }

  // Check if biometric is enabled
  static async isBiometricEnabled(): Promise<boolean> {
    try {
      const enabled = await SecureStore.getItemAsync('biometric_enabled');
      return enabled === 'true';
    } catch {
      return false;
    }
  }

  // Get current user
  static getCurrentUser(): User | null {
    const user = auth.currentUser;
    if (!user) return null;

    return {
      uid: user.uid,
      email: user.email!,
      displayName: user.displayName || undefined,
      photoURL: user.photoURL || undefined,
      emailVerified: user.emailVerified,
      createdAt: user.metadata.creationTime || new Date().toISOString(),
    };
  }
}
