import { createHash } from 'crypto';
import type { Request, Response } from 'express';
import { db } from '../src/index.js';
import { documents, usersTable } from '../src/db/schema.js';
import {
  deleteFromCloudinary,
  isCloudinaryResourceType,
  uploadToCloudinary,
} from '../services/cloudinary.service.js';
import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';

export const uploadDocument = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const fileHash = createHash('sha256').update(req.file.buffer).digest('hex');
    
    const result = await uploadToCloudinary(req.file.buffer, 'documents');

    const ExistingDocument = await db.select().from(documents).where(eq(documents.fileHash, fileHash));

    if (ExistingDocument.length > 0) {
      return res.status(409).json({ message: 'File already exists' });
    }

    //  const saved = {
    //    url: result.secure_url,
    //    publicId: result.public_id,
    //    resourceType: result.resource_type,
    //    originalName: req.file.originalname,
    //    mimeType: req.file.mimetype,
    //    size: req.file.size,
    //    fileHash: fileHash,
    //  }

    //  console.log('req.file.buffer:', req.file.buffer);

    //  console.log('Document saved:', saved);

    const [saved] = await db.insert(documents).values({
      uploaderId: userId,
      url: result.secure_url,
      publicId: result.public_id,
      resourceType: result.resource_type,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      fileHash: fileHash,
    }).returning();

    return res.status(201).json(saved);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Upload failed' });
  }
};

export const fetchMaterials = async (req: Request, res: Response) => {
  const userId = req.userId;

  if (!userId) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    const materials = await db
      .select({
        id: documents.id,
        originalName: documents.originalName,
        url: documents.url,
        mimeType: documents.mimeType,
        size: documents.size,
        createdAt: documents.createdAt,
      })
      .from(documents)
      .orderBy(desc(documents.createdAt));

    return res.json(materials);
  } catch (error) {
    console.error('Unable to fetch materials:', error);
    return res.status(500).json({ message: 'Unable to fetch materials' });
  }
};

export const deleteMaterial = async (req: Request, res: Response) => {
  const userId = req.userId;

  if (!userId) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const idResult = z.string().uuid().safeParse(req.params.id);
  if (!idResult.success) {
    return res.status(400).json({ message: 'Invalid material id' });
  }

  try {
    const [user] = await db
      .select({ role: usersTable.role })
      .from(usersTable)
      .where(eq(usersTable.id, userId))
      .limit(1);

    if (user?.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can delete materials' });
    }

    const [material] = await db
      .select({
        publicId: documents.publicId,
        resourceType: documents.resourceType,
      })
      .from(documents)
      .where(eq(documents.id, idResult.data))
      .limit(1);

    if (!material) {
      return res.status(404).json({ message: 'Material not found' });
    }

    if (!isCloudinaryResourceType(material.resourceType)) {
      console.error('Unsupported Cloudinary resource type:', material.resourceType);
      return res.status(500).json({ message: 'Unable to delete material' });
    }

    const cloudinaryResult = await deleteFromCloudinary(
      material.publicId,
      material.resourceType,
    );

    if (
      cloudinaryResult.result !== 'ok' &&
      cloudinaryResult.result !== 'not found'
    ) {
      console.error('Cloudinary did not delete material:', cloudinaryResult);
      return res.status(502).json({ message: 'Unable to delete stored material' });
    }

    await db.delete(documents).where(eq(documents.id, idResult.data));

    return res.status(200).json({ message: 'Material deleted successfully' });
  } catch (error) {
    console.error('Unable to delete material:', error);
    return res.status(500).json({ message: 'Unable to delete material' });
  }
};