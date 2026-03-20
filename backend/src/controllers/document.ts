import { Request, Response } from 'express';
import { Document } from '../models/Document';
import path from 'path';
import fs from 'fs';
import { getPineconeIndex } from '../config/pinecone';

export const uploadDocument = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const doc = new Document({
      filename: req.file.filename,
      originalName: req.file.originalname,
      status: 'pending'
    });

    await doc.save();
    res.json({ message: 'File uploaded successfully', document: doc });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getDocuments = async (req: Request, res: Response) => {
  try {
    const docs = await Document.find().sort({ createdAt: -1 });
    res.json(docs);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteDocument = async (req: Request, res: Response) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: 'Not found' });

    const uploadPath = process.env.STORAGE_PATH || './uploads';
    const filePath = path.join(uploadPath, doc.filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    
    if (doc.status === 'completed') {
      const index = await getPineconeIndex();
      try {
        await index.deleteMany({ source: doc.originalName } as any);
      } catch (e) {
        console.warn('Pinecone deletion failed', e);
      }
    }

    await doc.deleteOne();
    res.json({ message: 'Deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
