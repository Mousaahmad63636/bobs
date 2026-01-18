const admin = require('firebase-admin');

// Initialize Firebase Admin
const serviceAccount = {
  projectId: process.env.FIREBASE_PROJECT_ID,
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
  privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n')
};

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    storageBucket: `${process.env.FIREBASE_PROJECT_ID}.appspot.com`
  });
}

const db = admin.firestore();

async function checkImages() {
  console.log('📥 Fetching menu items...\n');

  const snapshot = await db.collection('menuItems').get();
  const menuItems = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

  console.log(`Total items: ${menuItems.length}\n`);

  // Sample first 5 items
  console.log('Sample of first 5 items:\n');
  menuItems.slice(0, 5).forEach((item, index) => {
    console.log(`Item ${index + 1}:`);
    console.log(`  Name: ${item.name}`);
    console.log(`  Image: ${item.image || 'NO IMAGE'}`);
    console.log(`  Category: ${item.category}`);
    console.log('');
  });

  // Count items with images
  const withImages = menuItems.filter(item => item.image && item.image.trim() !== '');
  const withFirebaseImages = menuItems.filter(item =>
    item.image && item.image.includes('firebasestorage.googleapis.com')
  );

  console.log('Statistics:');
  console.log(`  Items with any image: ${withImages.length}`);
  console.log(`  Items with Firebase Storage images: ${withFirebaseImages.length}`);
  console.log(`  Items without images: ${menuItems.length - withImages.length}`);

  if (withFirebaseImages.length > 0) {
    console.log('\nSample Firebase URLs:');
    withFirebaseImages.slice(0, 3).forEach((item, index) => {
      console.log(`  ${index + 1}. ${item.name}: ${item.image.substring(0, 100)}...`);
    });
  }
}

checkImages()
  .then(() => process.exit(0))
  .catch(error => {
    console.error('Error:', error);
    process.exit(1);
  });
