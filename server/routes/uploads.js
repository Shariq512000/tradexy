import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'uploads');
const storage = multer.diskStorage({
  destination: dir,
  filename: (_req, file, cb) => cb(null, crypto.randomUUID() + (path.extname(file.originalname).toLowerCase() || '.png')),
});
const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024, files: 10 },
  fileFilter: (_req, file, cb) => cb(null, /^image\/(png|jpe?g|webp)$/.test(file.mimetype)),
});

const router = Router();
// Chart screenshots: returns public URLs to store on the trade.
router.post('/', upload.array('files', 10), (req, res) => {
  res.status(201).json({ urls: (req.files || []).map((f) => `/uploads/${f.filename}`) });
});

export default router;
