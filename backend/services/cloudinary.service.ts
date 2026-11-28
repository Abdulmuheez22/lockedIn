import cloudinary from '../config/cloudinary.config.js';
import type { UploadApiResponse } from 'cloudinary';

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