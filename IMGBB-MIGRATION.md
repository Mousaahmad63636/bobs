# ImgBB Image Hosting Setup

## What Changed

Your menu application now uses **ImgBB** for image hosting instead of Firebase Storage. This eliminates the need for Firebase billing.

## What You Need

1. **ImgBB API Key** - Already added to `.env.local`
   ```env
   IMGBB_API_KEY=97b00b3330dfba5f8c867cf7c9a0ad71
   ```

## How It Works

### For Hero Images
- When you upload a hero image through the admin panel, it now:
  1. Uploads the image to ImgBB
  2. Stores the ImgBB URL in Firestore (not the base64 data)
  3. Displays the image from ImgBB's CDN

### For Menu Item Images
- When you add or update menu items with images:
  1. The image is uploaded to ImgBB
  2. The ImgBB URL is stored in Firestore
  3. Images are served from ImgBB's fast CDN

## Files Modified

### Core Utilities
- `lib/imgbbUpload.js` - New utility for uploading to ImgBB

### Services
- `services/heroImageService.js` - Now uploads to ImgBB
- `services/firestoreService.js` - Now uploads menu item images to ImgBB

### Configuration
- `next.config.js` - Added `i.ibb.co` to allowed image domains
- `pages/index.js` - Simplified image handling (ImgBB provides optimization)
- `package.json` - Added axios dependency

## Benefits

✅ **No Firebase Billing Required** - Free image hosting
✅ **Fast CDN** - ImgBB serves images from their global CDN
✅ **Unlimited Uploads** - Free tier is unlimited
✅ **Automatic Optimization** - ImgBB optimizes images automatically
✅ **Simple Migration** - No need to migrate existing images, just use new Firebase account

## Using Your New Firebase Account

When you create your new Firebase account:

1. Update your `.env.local` with the new Firebase credentials
2. All new images will be uploaded to ImgBB
3. Image URLs will be stored in your new Firestore database
4. Everything will work without Firebase Storage

## Testing

### Test Hero Image Upload
1. Go to `/admin/hero-image`
2. Upload an image
3. Check that it displays correctly
4. Image should be hosted on `i.ibb.co`

### Test Menu Item Image Upload
1. Go to `/admin/add-item`
2. Add a menu item with an image
3. Check that the image displays correctly on the menu
4. Image should be hosted on `i.ibb.co`

## Important Notes

- **No Migration Needed** - Since you're using a new Firebase account, you don't need to migrate old images
- **Delete URLs** - ImgBB provides delete URLs, but deletion must be manual (no API delete)
- **Free Forever** - ImgBB's free tier has no limits on uploads or bandwidth

## Troubleshooting

### Image Upload Fails
- Check that `IMGBB_API_KEY` is set in `.env.local`
- Check browser console for errors
- Verify ImgBB API key is valid at https://api.imgbb.com/

### Images Don't Display
- Check that `i.ibb.co` is in `next.config.js` domains
- Restart your dev server after config changes
- Check network tab to see if images are loading

## Next Steps

1. **Setup New Firebase Account** - Create new Firebase project
2. **Update Environment Variables** - Add new Firebase credentials to `.env.local`
3. **Test Image Uploads** - Upload hero image and menu items
4. **Deploy** - Deploy to Netlify with updated environment variables
