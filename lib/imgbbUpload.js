// ImgBB Upload Utility
import axios from 'axios';

const IMGBB_API_KEY = process.env.IMGBB_API_KEY;
const IMGBB_UPLOAD_URL = 'https://api.imgbb.com/1/upload';

/**
 * Upload an image to ImgBB
 * @param {string} base64Image - Base64 encoded image string (with or without data:image prefix)
 * @param {string} name - Optional name for the image
 * @returns {Promise<Object>} - Returns image URL and metadata
 */
export async function uploadToImgBB(base64Image, name = 'menu-image') {
  try {
    if (!IMGBB_API_KEY) {
      throw new Error('IMGBB_API_KEY is not configured in environment variables');
    }

    // Remove data:image/xxx;base64, prefix if present
    const base64Data = base64Image.includes('base64,')
      ? base64Image.split('base64,')[1]
      : base64Image;

    // Create form data
    const formData = new FormData();
    formData.append('key', IMGBB_API_KEY);
    formData.append('image', base64Data);
    formData.append('name', name);

    // Upload to ImgBB
    const response = await axios.post(IMGBB_UPLOAD_URL, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    if (response.data && response.data.success) {
      const imageData = response.data.data;
      return {
        url: imageData.url, // Direct image URL
        displayUrl: imageData.display_url, // Display URL (can be same as url)
        deleteUrl: imageData.delete_url, // URL to delete the image
        thumbnailUrl: imageData.thumb?.url || imageData.medium?.url || imageData.url, // Thumbnail
        mediumUrl: imageData.medium?.url || imageData.url, // Medium size
        width: imageData.width,
        height: imageData.height,
        size: imageData.size,
        title: imageData.title,
        id: imageData.id,
      };
    } else {
      throw new Error('ImgBB upload failed: ' + JSON.stringify(response.data));
    }
  } catch (error) {
    console.error('Error uploading to ImgBB:', error.response?.data || error.message);
    throw new Error('Failed to upload image to ImgBB: ' + (error.response?.data?.error?.message || error.message));
  }
}

/**
 * Upload an image from a URL to ImgBB
 * @param {string} imageUrl - URL of the image to upload
 * @param {string} name - Optional name for the image
 * @returns {Promise<Object>} - Returns image URL and metadata
 */
export async function uploadFromUrlToImgBB(imageUrl, name = 'menu-image') {
  try {
    if (!IMGBB_API_KEY) {
      throw new Error('IMGBB_API_KEY is not configured in environment variables');
    }

    // Fetch the image
    const imageResponse = await axios.get(imageUrl, { responseType: 'arraybuffer' });
    const base64Image = Buffer.from(imageResponse.data, 'binary').toString('base64');

    // Upload to ImgBB
    return await uploadToImgBB(base64Image, name);
  } catch (error) {
    console.error('Error uploading from URL to ImgBB:', error.message);
    throw new Error('Failed to upload image from URL to ImgBB: ' + error.message);
  }
}

/**
 * Delete an image from ImgBB (requires delete URL)
 * Note: ImgBB doesn't provide a delete API via API key, you need the delete URL
 * @param {string} deleteUrl - Delete URL from upload response
 */
export async function deleteFromImgBB(deleteUrl) {
  console.warn('ImgBB does not support programmatic deletion via API. Use the delete URL:', deleteUrl);
  return { message: 'Please use the delete URL to manually delete the image', deleteUrl };
}
