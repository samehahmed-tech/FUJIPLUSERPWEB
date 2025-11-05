import express, { Request, Response } from 'express';
import Wallpaper from '../models/Wallpaper';
import multer from 'multer';
import path from 'path';

const router = express.Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/uploads/')
  },
  filename: function (req, file, cb) {
    cb(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname))
  }
});

const upload = multer({ storage: storage });

// Read all
router.get('/', async (_req: Request, res: Response) => {
  try {
    const wallpapers = await Wallpaper.find();
    res.send(wallpapers);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Create
router.post('/', upload.single('wallpaper'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).send({ message: 'Please upload a file' });
    }
    const newWallpaper = new Wallpaper({
      name: req.body.name || req.file.filename,
      url: `/uploads/${req.file.filename}`
    });
    await newWallpaper.save();
    res.status(201).send(newWallpaper);
  } catch (error) {
    res.status(400).send(error);
  }
});

export default router;
