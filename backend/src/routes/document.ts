import { Router } from 'express';
import multer from 'multer';
import { uploadDocument, getDocuments, deleteDocument } from '../controllers/document';
import { requireAdmin } from '../middleware/auth';
import path from 'path';
import fs from 'fs';

const storagePath = process.env.STORAGE_PATH || './uploads';
if (!fs.existsSync(storagePath)) fs.mkdirSync(storagePath, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, storagePath),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});

const upload = multer({ storage });
const router = Router();

router.post('/upload', requireAdmin, upload.single('file'), uploadDocument);
router.get('/', requireAdmin, getDocuments);
router.delete('/:id', requireAdmin, deleteDocument);

export default router;
