import express, { Request, Response } from 'express';
import WarehouseType from '../models/WarehouseType';

const router = express.Router();

// Create
router.post('/', async (req: Request, res: Response) => {
  try {
    const wt = await WarehouseType.create({ name: req.body.name });
    res.status(201).send(wt);
  } catch (error) {
    res.status(400).send(error);
  }
});

// Read all
router.get('/', async (_req: Request, res: Response) => {
  try {
    const types = await WarehouseType.find().sort({ name: 1 });
    res.send(types);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Update
router.patch('/:id', async (req: Request, res: Response) => {
  try {
    const wt = await WarehouseType.findByIdAndUpdate(req.params.id, { name: req.body.name }, { new: true, runValidators: true });
    if (!wt) return res.status(404).send();
    res.send(wt);
  } catch (error) {
    res.status(400).send(error);
  }
});

// Delete
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const wt = await WarehouseType.findByIdAndDelete(req.params.id);
    if (!wt) return res.status(404).send();
    res.send(wt);
  } catch (error) {
    res.status(500).send(error);
  }
});

export default router;
