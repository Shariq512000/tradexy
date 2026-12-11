import { Router } from 'express';
import multer from 'multer';
import crypto from 'crypto';
import File from '../models/File.js';
import auth from '../middleware/auth.js';

// Vercel caps request bodies at 4.5 MB, so the client uploads one (compressed) image per request.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024, files: 10 },
  fileFilter: (_req, file, cb) => cb(null, /^image\/(png|jpe?g|webp)$/.test(file.mimetype)),
});

const router = Router();

router.post('/', auth, upload.array('files', 10), async (req, res) => {
  const docs = await File.insertMany((req.files || []).map((f) => ({
    key: crypto.randomUUID(), user: req.userId, contentType: f.mimetype, size: f.size, data: f.buffer,
  })));
  res.status(201).json({ urls: docs.map((d) => `/api/files/${d.key}`) });
});

// Public read by unguessable key, so <img src> works without an auth header.
router.get('/:key', async (req, res) => {
  const f = await File.findOne({ key: req.params.key });
  if (!f) return res.status(404).end();
  res.set('Content-Type', f.contentType).set('Cache-Control', 'private, max-age=31536000, immutable').send(f.data);
});

export default router;
