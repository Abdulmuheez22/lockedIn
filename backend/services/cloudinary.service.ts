import cloudinary from '../config/cloudinary.config.js';
import type { UploadApiResponse } from 'cloudinary';

export type CloudinaryResourceType = 'image' | 'video' | 'raw';

export const isCloudinaryResourceType = (
  resourceType: string,
): resourceType is CloudinaryResourceType =>
  resourceType === 'image' || resourceType === 'video' || resourceType === 'raw';

export const uploadToCloudinary = ( buffer: Buffer, folder: string ): Promise<UploadApiResponse> => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { resource_type: 'auto', folder },
      (error, result) => {
        if (error) return reject(error);
        if (!result) return reject(new Error('Cloudinary returned no result'));
        resolve(result);
      }
    );

    stream.end(buffer);
  });
};

export const deleteFromCloudinary = (
  publicId: string,
  resourceType: CloudinaryResourceType,
) => cloudinary.uploader.destroy(publicId, { resource_type: resourceType });