import express, { Request, Response } from 'express';
import Treasury from '../models/Treasury';

const router = express.Router();

// Create
router.post('/', async (req: Request, res: Response) => {
  try {
    const treasury = new Treasury(req.body);
    await treasury.save();
    res.status(201).send(treasury);
  } catch (error) {
    res.status(400).send(error);
  }
});

// Read all
router.get('/', async (_req: Request, res: Response) => {
  try {
    const treasuries = await Treasury.find().populate('type');
    res.send(treasuries);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Read one
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const treasury = await Treasury.findById(req.params.id).populate('type');
    if (!treasury) return res.status(404).send();
    res.send(treasury);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Update
router.patch('/:id', async (req: Request, res: Response) => {
  try {
    const treasury = await Treasury.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!treasury) return res.status(404).send();
    res.send(treasury);
  } catch (error) {
    res.status(400).send(error);
  }
});

// Delete
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const treasury = await Treasury.findByIdAndDelete(req.params.id);
    if (!treasury) return res.status(404).send();
    res.send(treasury);
  } catch (error) {
    res.status(500).send(error);
  }
});

export default router;


