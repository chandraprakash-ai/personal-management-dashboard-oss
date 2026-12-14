import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

/**
 * Server-side helper to destroy/delete a file from Cloudinary storage by public_id
 */
export async function deleteFromCloudinary(publicId: string, resourceType: 'image' | 'raw' = 'raw') {
  try {
    let result = await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
    if (result.result !== 'ok') {
      // Retry with alternative resource type
      const altType = resourceType === 'raw' ? 'image' : 'raw';
      result = await cloudinary.uploader.destroy(publicId, { resource_type: altType });
    }
    return result;
  } catch (error: any) {
    console.error('Error deleting file from Cloudinary:', error);
    throw new Error(error.message || 'Failed to delete file from Cloudinary');
  }
}
