// Server-side hero image service (uses ImgBB for storage)
import { getFirestoreDb } from '../lib/firebase';
import { uploadToImgBB } from '../lib/imgbbUpload';

const HERO_DOC_ID = 'homepage-hero';
const HERO_COLLECTION = 'siteSettings';

/**
 * Get current hero image data
 * Returns image URL and metadata
 */
export async function getHeroImage() {
  try {
    const db = getFirestoreDb();
    const docRef = db.collection(HERO_COLLECTION).doc(HERO_DOC_ID);
    const docSnap = await docRef.get();

    if (docSnap.exists) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    console.error('Error fetching hero image:', error);
    throw new Error('Failed to fetch hero image: ' + error.message);
  }
}

/**
 * Save hero image - uploads to ImgBB and stores URL in Firestore
 * @param {string} imageBase64 - Base64 encoded image string
 */
export async function saveHeroImage(imageBase64) {
  try {
    // Upload image to ImgBB
    const imgbbResult = await uploadToImgBB(imageBase64, 'hero-image');

    // Store the ImgBB URL in Firestore (not the base64)
    const db = getFirestoreDb();
    const docRef = db.collection(HERO_COLLECTION).doc(HERO_DOC_ID);

    const heroData = {
      image: imgbbResult.url, // Store ImgBB URL
      thumbnailUrl: imgbbResult.thumbnailUrl,
      deleteUrl: imgbbResult.deleteUrl, // Store delete URL for later cleanup
      uploadedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await docRef.set(heroData, { merge: true });

    return heroData;
  } catch (error) {
    console.error('Error saving hero image:', error);
    throw new Error('Failed to save hero image: ' + error.message);
  }
}

/**
 * Clear hero image from Firestore
 */
export async function clearHeroImage() {
  try {
    const db = getFirestoreDb();
    const docRef = db.collection(HERO_COLLECTION).doc(HERO_DOC_ID);
    
    await docRef.set({
      image: null,
      uploadedAt: null,
      updatedAt: new Date().toISOString()
    }, { merge: true });
    
    return true;
  } catch (error) {
    console.error('Error clearing hero image:', error);
    throw new Error('Failed to clear hero image: ' + error.message);
  }
}
