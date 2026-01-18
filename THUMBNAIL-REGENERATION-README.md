# Thumbnail Regeneration Script

This script re-uploads all existing menu item images to trigger the Firebase Resize Images extension, which will automatically generate thumbnails.

## Prerequisites

1. ✅ Firebase Resize Images extension must be installed and active
2. ✅ Environment variables must be set in `.env.local`:
   - `FIREBASE_PROJECT_ID`
   - `FIREBASE_CLIENT_EMAIL`
   - `FIREBASE_PRIVATE_KEY`

## How to Run

```bash
npm run regenerate-thumbnails
```

## What It Does

1. **Fetches all menu items** from Firestore
2. **Extracts unique image URLs** from Firebase Storage
3. **Downloads each image** from Firebase Storage
4. **Re-uploads the image** with the same name and path
5. **Firebase Resize Images extension** detects the new upload and automatically creates:
   - `image_200x200.webp` - Fast thumbnail for menu display
   - `image_400x400.webp` - Medium quality thumbnail

## Expected Output

```
🚀 Starting thumbnail regeneration process...

📥 Fetching menu items from Firestore...
✅ Found 25 menu items

🖼️  Found 20 unique images to process

[1/20] Processing: menu-images/pizza-margherita.jpg
  ⬇️  Downloading...
  ✓ Downloaded 1234.5 KB
  ⬆️  Re-uploading to trigger thumbnail generation...
  ✅ Successfully re-uploaded!

[2/20] Processing: menu-images/pasta-carbonara.jpg
...

============================================================
📊 SUMMARY
============================================================
✅ Successfully processed: 20
❌ Failed: 0
📝 Total: 20
============================================================

✨ Done! The Firebase Resize Images extension will now generate
   thumbnails in the background. This may take a few minutes.

💡 Check your Firebase Storage console to see the new _200x200.webp
   and _400x400.webp files being created.
```

## What Happens Next

1. **Extension Processes Images** - Firebase runs the extension in the background
2. **Thumbnails Created** - You'll see new `_200x200.webp` and `_400x400.webp` files appear
3. **Menu Loads Faster** - Your Next.js app will automatically use the thumbnails

## Verification

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Navigate to Storage
3. Look for your menu images folder
4. You should see new files with `_200x200.webp` and `_400x400.webp` suffixes

## Timing

- **Script Runtime**: ~30 seconds to 2 minutes (depending on number of images)
- **Extension Processing**: 2-10 minutes after script completes
- **Total Time**: Usually 5-15 minutes for full completion

## Troubleshooting

### Script fails with "Permission Denied"
- Check that your Firebase service account has Storage Admin permissions

### Script completes but no thumbnails appear
- Wait 5-10 minutes for the extension to process
- Check Firebase Extensions logs in the console
- Verify the extension is active and properly configured

### Some images fail to process
- The script will log specific errors for each failed image
- Common causes: corrupted images, incorrect permissions, missing files
- You can re-run the script - it will only process what's needed

## Manual Alternative

If the script doesn't work, you can manually trigger thumbnail generation:

1. Go to Firebase Storage Console
2. For each image, download it
3. Re-upload it with the same name
4. The extension will detect the upload and create thumbnails

## Questions?

This script was created to solve the slow image loading problem by ensuring all existing images have optimized thumbnails. The extension will automatically handle all future uploads.
