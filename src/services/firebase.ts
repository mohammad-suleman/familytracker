import { initializeApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getDatabase, Database } from 'firebase/database';
import { getStorage, FirebaseStorage } from 'firebase/storage';
import config from '../config';

let app: FirebaseApp;
let auth: Auth;
let database: Database;
let storage: FirebaseStorage;

export const initializeFirebase = () => {
  try {
    app = initializeApp({
      apiKey: config.firebase.apiKey,
      authDomain: config.firebase.authDomain,
      databaseURL: config.firebase.databaseURL,
      projectId: config.firebase.projectId,
      storageBucket: config.firebase.storageBucket,
    });

    auth = getAuth(app);
    database = getDatabase(app);
    storage = getStorage(app);

    console.log('Firebase initialized successfully');
  } catch (error) {
    console.error('Firebase initialization error:', error);
    throw error;
  }
};

export const getFirebaseAuth = () => auth;
export const getFirebaseDatabase = () => database;
export const getFirebaseStorage = () => storage;
export const getFirebaseApp = () => app;

export { auth, database, storage, app };
