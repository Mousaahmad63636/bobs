// Firebase configuration - server-side only
import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

// Initialize Firebase Admin SDK
const initFirebase = () => {
  if (getApps().length === 0) {
    console.log('Initializing Firebase Admin SDK...');
    
    // Check if required environment variables are present
    const requiredEnvVars = [
      'FIREBASE_PROJECT_ID',
      'FIREBASE_PRIVATE_KEY_ID', 
      'FIREBASE_PRIVATE_KEY',
      'FIREBASE_CLIENT_EMAIL',
      'FIREBASE_CLIENT_ID'
    ];
    
    const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
    if (missingVars.length > 0) {
      throw new Error(`Missing Firebase environment variables: ${missingVars.join(', ')}`);
    }
    
    const serviceAccount = {
      type: "service_account",
      project_id: process.env.FIREBASE_PROJECT_ID,
      private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
      private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      client_email: process.env.FIREBASE_CLIENT_EMAIL,
      client_id: process.env.FIREBASE_CLIENT_ID,
      auth_uri: "https://accounts.google.com/o/oauth2/auth",
      token_uri: "https://oauth2.googleapis.com/token",
      auth_provider_x509_cert_url: "https://www.googleapis.com/oauth2/v1/certs",
      client_x509_cert_url: `https://www.googleapis.com/robot/v1/metadata/x509/${process.env.FIREBASE_CLIENT_EMAIL}`
    };

    console.log('Firebase config - Project ID:', process.env.FIREBASE_PROJECT_ID);
    console.log('Firebase config - Client Email:', process.env.FIREBASE_CLIENT_EMAIL);

    initializeApp({
      credential: cert(serviceAccount),
      projectId: process.env.FIREBASE_PROJECT_ID,
    });
    
    console.log('Firebase Admin SDK initialized successfully');
  }
};

// Get Firestore instance
export const getFirestoreDb = () => {
  try {
    // Only skip Firebase during build if we're actually in a build context (NEXT_PHASE is set)
    // At runtime (API routes), we should always try to connect
    const isBuildTime = process.env.NEXT_PHASE === 'phase-production-build';

    if (isBuildTime && !process.env.FIREBASE_PROJECT_ID) {
      console.warn('Firebase not initialized - missing environment variables during build');
      return null;
    }

    initFirebase();
    return getFirestore();
  } catch (error) {
    console.error('Error initializing Firebase:', error);
    console.error('Error details:', error.message);
    console.error('Error stack:', error.stack);

    // Only return null during actual build time
    const isBuildTime = process.env.NEXT_PHASE === 'phase-production-build';
    if (isBuildTime) {
      console.warn('Firebase initialization failed during build, returning null');
      return null;
    }

    // At runtime, throw the error so we can see what's wrong
    throw new Error(`Firebase initialization failed: ${error.message}`);
  }
};

// Collection name
export const MENU_ITEMS_COLLECTION = 'menuItems';
