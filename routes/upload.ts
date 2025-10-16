import { Router } from 'express';
import multer from 'multer';
import fs from 'node:fs/promises';
import { PDFReader } from '@llamaindex/readers/pdf';
import { vectorizeDocument } from './utils';

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, file.originalname),
  }),
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.mimetype === 'text/plain') {
      cb(null, true);
    } else {
      cb(new Error('Only .pdf and .txt files are allowed'));
    }
  },
});

const uploadRouter = Router();

uploadRouter.post('/', upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }
  let text = '';
  if (req.file.mimetype === 'application/pdf') {
    const reader = new PDFReader();
    const fileBuffer = await fs.readFile(req.file.path);
    const docOutput = await reader.loadDataAsContent(fileBuffer);
    text = docOutput.map((item) => item.text).join('\n');
  } else if (req.file.mimetype === 'text/plain') {
    text = await fs.readFile(req.file.path, 'utf-8');
  } else {
    return res.status(400).json({ error: 'Unsupported file type' });
  }
  const sessionId = crypto.randomUUID();
  const response = await vectorizeDocument(text, sessionId, { fileName: req.file.originalname });
  res.status(200).json({ message: 'File uploaded successfully', sessionId, fileName: req.file.originalname });
});

export default uploadRouter;
