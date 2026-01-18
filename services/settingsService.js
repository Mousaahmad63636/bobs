// Settings service - server-side only
import { getFirestoreDb } from '../lib/firebase';

const SETTINGS_COLLECTION = 'settings';
const SETTINGS_DOC_ID = 'general';

// Default settings
const DEFAULT_SETTINGS = {
  phoneNumber: '96100000000',
  currencySymbol: 'LBP',
  restaurantName: '',
  restaurantDescription: '',
  deliveryFee: 0,
};

// Get settings from Firestore
export const getSettings = async () => {
  try {
    const db = getFirestoreDb();
    
    // Return defaults if database is not available (during build)
    if (!db) {
      console.warn('Database not available, returning default settings');
      return DEFAULT_SETTINGS;
    }
    
    const doc = await db.collection(SETTINGS_COLLECTION).doc(SETTINGS_DOC_ID).get();
    
    if (!doc.exists) {
      // Create default settings if they don't exist
      await db.collection(SETTINGS_COLLECTION).doc(SETTINGS_DOC_ID).set({
        ...DEFAULT_SETTINGS,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      return DEFAULT_SETTINGS;
    }
    
    const data = doc.data();
    return {
      phoneNumber: data.phoneNumber || DEFAULT_SETTINGS.phoneNumber,
      currencySymbol: data.currencySymbol || DEFAULT_SETTINGS.currencySymbol,
      restaurantName: data.restaurantName || DEFAULT_SETTINGS.restaurantName,
      restaurantDescription: data.restaurantDescription || DEFAULT_SETTINGS.restaurantDescription,
      deliveryFee: data.deliveryFee ?? DEFAULT_SETTINGS.deliveryFee,
    };
  } catch (error) {
    console.error('Error fetching settings:', error);
    return DEFAULT_SETTINGS;
  }
};

// Update settings in Firestore
export const updateSettings = async (settings) => {
  try {
    const db = getFirestoreDb();
    
    if (!db) {
      throw new Error('Database not available');
    }
    
    const updateData = {
      ...settings,
      updatedAt: new Date(),
    };
    
    await db.collection(SETTINGS_COLLECTION).doc(SETTINGS_DOC_ID).set(updateData, { merge: true });
    
    return {
      success: true,
      settings: updateData,
    };
  } catch (error) {
    console.error('Error updating settings:', error);
    throw new Error('Failed to update settings');
  }
};

export default {
  getSettings,
  updateSettings,
  DEFAULT_SETTINGS,
};
