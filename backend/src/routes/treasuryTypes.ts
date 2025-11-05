import express, { Request, Response } from 'express';
import TreasuryType from '../models/TreasuryType';

const router = express.Router();

// Create
router.post('/', async (req: Request, res: Response) => {
  try {
    const tt = await TreasuryType.create({ name: req.body.name });
    res.status(201).send(tt);
  } catch (error) {
    res.status(400).send(error);
  }
});

// Read all
router.get('/', async (_req: Request, res: Response) => {
  try {
    const types = await TreasuryType.find().sort({ name: 1 });
    res.send(types);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Update
router.patch('/:id', async (req: Request, res: Response) => {
  try {
    const tt = await TreasuryType.findByIdAndUpdate(req.params.id, { name: req.body.name }, { new: true, runValidators: true });
    if (!tt) return res.status(404).send();
    res.send(tt);
  } catch (error) {
    res.status(400).send(error);
  }
});

// Delete
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const tt = await TreasuryType.findByIdAndDelete(req.params.id);
    if (!tt) return res.status(404).send();
    res.send(tt);
  } catch (error) {
    res.status(500).send(error);
  }
});

export default router;
