// middleware/errorHandler.ts
import multer from 'multer';
import type { Request, Response, NextFunction } from 'express';

export const errorHandler = ( err: Error, req: Request, res: Response, next: NextFunction ) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ message: err.message });
  }
  if (err.message === 'File type not allowed') {
    return res.status(400).json({ message: err.message });
  }
  next(err);
};