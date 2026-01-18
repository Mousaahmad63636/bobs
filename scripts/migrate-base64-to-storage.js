const admin = require('firebase-admin');
const crypto = require('crypto');

// Initialize Firebase Admin
const serviceAccount = {
  projectId: process.env.FIREBASE_PROJECT_ID,
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
  privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n')
};

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    storageBucket: `${process.env.FIREBASE_PROJECT_ID}.firebasestorage.app`
  });
}

const db = admin.firestore();
const bucket = admin.storage().bucket();

// Extract image data and content type from base64 data URI
function parseDataUri(dataUri) {
  if (!dataUri || !dataUri.startsWith('data:')) {
    return null;
  }

  try {
    // Format: data:image/jpeg;base64,/9j/4AAQ...
    const matches = dataUri.match(/^data:([^;]+);base64,(.+)$/);
    if (!matches) {
      return null;
    }

    const contentType = matches[1];
    const base64Data = matches[2];
    const buffer = Buffer.from(base64Data, 'base64');

    // Get file extension from content type
    const extension = contentType.split('/')[1] || 'jpg';

    return {
      buffer,
      contentType,
      extension
    };
  } catch (error) {
    console.error('Error parsing data URI:', error.message);
    return null;
  }
}

// Generate unique filename
function generateFileName(itemName, itemId, extension) {
  // Clean item name for filename
  const cleanName = itemName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 50);

  // Add short hash for uniqueness
  const hash = crypto.createHash('md5').update(itemId).digest('hex').substring(0, 8);

  return `menu-images/${cleanName}-${hash}.${extension}`;
}

// Upload image to Firebase Storage
async function uploadToStorage(imageData, fileName) {
  const file = bucket.file(fileName);

  await file.save(imageData.buffer, {
    metadata: {
      contentType: imageData.contentType,
      metadata: {
        migratedAt: new Date().toISOString(),
        originalFormat: 'base64-data-uri'
      }
    },
    public: false, // Keep private, use download URLs
    resumable: false // Faster for small files
  });

  // Make file publicly readable
  await file.makePublic();

  // Get public URL
  const publicUrl = `https://storage.googleapis.com/${bucket.name}/${fileName}`;

  return publicUrl;
}

// Main migration function
async function migrateImages() {
  console.log('🚀 Starting Base64 to Firebase Storage Migration\n');
  console.log('=' .repeat(70));

  try {
    // Fetch all menu items
    console.log('📥 Fetching menu items from Firestore...');
    const snapshot = await db.collection('menuItems').get();
    const menuItems = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    console.log(`✅ Found ${menuItems.length} menu items\n`);

    // Filter items with base64 images
    const itemsWithBase64 = menuItems.filter(item =>
      item.image && item.image.startsWith('data:')
    );

    console.log(`🖼️  Found ${itemsWithBase64.length} items with base64 images\n`);

    if (itemsWithBase64.length === 0) {
      console.log('✨ No base64 images to migrate. All done!');
      return;
    }

    // Process each item
    let migrated = 0;
    let failed = 0;
    const failedItems = [];

    for (let i = 0; i < itemsWithBase64.length; i++) {
      const item = itemsWithBase64[i];
      const progress = `[${i + 1}/${itemsWithBase64.length}]`;

      console.log(`\n${progress} Processing: "${item.name}" (ID: ${item.id})`);

      try {
        // Parse base64 data
        console.log('  📷 Parsing base64 image...');
        const imageData = parseDataUri(item.image);

        if (!imageData) {
          console.log('  ❌ Failed to parse base64 data');
          failed++;
          failedItems.push({ id: item.id, name: item.name, reason: 'Invalid base64 format' });
          continue;
        }

        const sizeKB = (imageData.buffer.length / 1024).toFixed(1);
        console.log(`  ✓ Parsed ${sizeKB} KB ${imageData.contentType}`);

        // Generate filename
        const fileName = generateFileName(item.name, item.id, imageData.extension);
        console.log(`  📁 Filename: ${fileName}`);

        // Upload to Storage
        console.log('  ⬆️  Uploading to Firebase Storage...');
        const storageUrl = await uploadToStorage(imageData, fileName);
        console.log(`  ✓ Uploaded successfully`);

        // Update Firestore
        console.log('  💾 Updating Firestore...');
        await db.collection('menuItems').doc(item.id).update({
          image: storageUrl,
          migratedAt: admin.firestore.FieldValue.serverTimestamp(),
          originalImageFormat: 'base64'
        });

        console.log(`  ✅ Migration complete!`);
        migrated++;

        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 200));

      } catch (error) {
        console.log(`  ❌ Error: ${error.message}`);
        failed++;
        failedItems.push({ id: item.id, name: item.name, reason: error.message });
      }
    }

    // Summary
    console.log('\n' + '='.repeat(70));
    console.log('📊 MIGRATION SUMMARY');
    console.log('='.repeat(70));
    console.log(`✅ Successfully migrated: ${migrated}`);
    console.log(`❌ Failed: ${failed}`);
    console.log(`📝 Total processed: ${itemsWithBase64.length}`);

    if (failedItems.length > 0) {
      console.log('\n❌ Failed Items:');
      failedItems.forEach(item => {
        console.log(`  - ${item.name} (${item.id}): ${item.reason}`);
      });
    }

    console.log('\n' + '='.repeat(70));
    console.log('✨ NEXT STEPS:');
    console.log('='.repeat(70));
    console.log('1. ✓ Images are now in Firebase Storage');
    console.log('2. ✓ Firestore has been updated with Storage URLs');
    console.log('3. ⏳ Firebase Resize Images extension will now create thumbnails');
    console.log('4. ⏳ Wait 5-10 minutes for thumbnails to be generated');
    console.log('5. 🚀 Your menu will load MUCH faster now!');
    console.log('\n💡 Check Firebase Storage console to see your new images');
    console.log('   and the _200x200.webp thumbnails being created!\n');

  } catch (error) {
    console.error('\n❌ Fatal error:', error);
    process.exit(1);
  }
}

// Run the migration
migrateImages()
  .then(() => {
    console.log('\n✅ Migration script completed successfully!\n');
    process.exit(0);
  })
  .catch(error => {
    console.error('\n❌ Migration script failed:', error);
    process.exit(1);
  });
