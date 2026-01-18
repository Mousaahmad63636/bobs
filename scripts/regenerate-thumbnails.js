const admin = require('firebase-admin');
const https = require('https');
const http = require('http');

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
const bucket = admin.storage().bucket();

// Download image from URL
async function downloadImage(url) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;

    protocol.get(url, (response) => {
      if (response.statusCode !== 200) {
        reject(new Error(`Failed to download: ${response.statusCode}`));
        return;
      }

      const chunks = [];
      response.on('data', (chunk) => chunks.push(chunk));
      response.on('end', () => resolve(Buffer.concat(chunks)));
      response.on('error', reject);
    }).on('error', reject);
  });
}

// Extract file path from Firebase Storage URL
function getFilePathFromUrl(url) {
  try {
    const match = url.match(/\/o\/(.+?)\?/);
    if (match) {
      return decodeURIComponent(match[1]);
    }
    return null;
  } catch (error) {
    console.error('Error parsing URL:', error);
    return null;
  }
}

// Main function
async function regenerateThumbnails() {
  console.log('🚀 Starting thumbnail regeneration process...\n');

  try {
    // Fetch all menu items
    console.log('📥 Fetching menu items from Firestore...');
    const snapshot = await db.collection('menuItems').get();
    const menuItems = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    console.log(`✅ Found ${menuItems.length} menu items\n`);

    // Extract unique image URLs
    const imageUrls = new Set();
    menuItems.forEach(item => {
      if (item.image && item.image.includes('firebasestorage.googleapis.com')) {
        imageUrls.add(item.image);
      }
    });

    console.log(`🖼️  Found ${imageUrls.size} unique images to process\n`);

    if (imageUrls.size === 0) {
      console.log('⚠️  No images found to process. Exiting.');
      process.exit(0);
    }

    // Process each image
    let processed = 0;
    let failed = 0;

    for (const imageUrl of imageUrls) {
      try {
        const filePath = getFilePathFromUrl(imageUrl);

        if (!filePath) {
          console.log(`❌ Could not parse URL: ${imageUrl}`);
          failed++;
          continue;
        }

        console.log(`\n[${processed + 1}/${imageUrls.size}] Processing: ${filePath}`);

        // Download image
        console.log('  ⬇️  Downloading...');
        const imageBuffer = await downloadImage(imageUrl);
        console.log(`  ✓ Downloaded ${(imageBuffer.length / 1024).toFixed(1)} KB`);

        // Get file reference
        const file = bucket.file(filePath);

        // Check if file exists
        const [exists] = await file.exists();
        if (!exists) {
          console.log(`  ⚠️  File does not exist in storage: ${filePath}`);
          failed++;
          continue;
        }

        // Get original metadata
        const [metadata] = await file.getMetadata();
        const originalContentType = metadata.contentType || 'image/jpeg';

        // Re-upload with same name (this triggers the Resize Images extension)
        console.log('  ⬆️  Re-uploading to trigger thumbnail generation...');
        await file.save(imageBuffer, {
          metadata: {
            contentType: originalContentType,
            metadata: {
              regeneratedAt: new Date().toISOString()
            }
          }
        });

        console.log('  ✅ Successfully re-uploaded!');
        processed++;

        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 500));

      } catch (error) {
        console.log(`  ❌ Error processing image: ${error.message}`);
        failed++;
      }
    }

    console.log('\n' + '='.repeat(60));
    console.log('📊 SUMMARY');
    console.log('='.repeat(60));
    console.log(`✅ Successfully processed: ${processed}`);
    console.log(`❌ Failed: ${failed}`);
    console.log(`📝 Total: ${imageUrls.size}`);
    console.log('='.repeat(60));
    console.log('\n✨ Done! The Firebase Resize Images extension will now generate');
    console.log('   thumbnails in the background. This may take a few minutes.');
    console.log('\n💡 Check your Firebase Storage console to see the new _200x200.webp');
    console.log('   and _400x400.webp files being created.\n');

  } catch (error) {
    console.error('\n❌ Fatal error:', error);
    process.exit(1);
  }
}

// Run the script
regenerateThumbnails()
  .then(() => process.exit(0))
  .catch(error => {
    console.error('Script failed:', error);
    process.exit(1);
  });
