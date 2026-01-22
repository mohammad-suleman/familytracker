export interface Config {
  firebase: {
    apiKey: string;
    projectId: string;
    storageBucket: string;
    authDomain: string;
    databaseURL: string;
  };
  mapbox: {
    accessToken: string;
  };
  stripe: {
    publishableKey: string;
  };
  app: {
    backendUrl: string;
    tunnelSubdomain: string;
  };
}

const config: Config = {
  firebase: {
    apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || '',
    projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || '',
    storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
    authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
    databaseURL: process.env.EXPO_PUBLIC_FIREBASE_DATABASE_URL || '',
  },
  mapbox: {
    accessToken: process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN || '',
  },
  stripe: {
    publishableKey: process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY || '',
  },
  app: {
    backendUrl: process.env.EXPO_PUBLIC_BACKEND_URL || 'https://familyshield-5.preview.emergentagent.com',
    tunnelSubdomain: process.env.EXPO_TUNNEL_SUBDOMAIN || 'familyshield-5',
  },
};

export default config;
