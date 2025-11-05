import express, { Request, Response } from 'express';
import BillOfMaterials from '../models/BillOfMaterials';

const router = express.Router();

// Create a new bill of materials
router.post('/', async (req: Request, res: Response) => {
  try {
    const billOfMaterials = new BillOfMaterials(req.body);
    await billOfMaterials.save();
    res.status(201).send(billOfMaterials);
  } catch (error) {
    res.status(400).send(error);
  }
});

// Get all bills of materials
router.get('/', async (req: Request, res: Response) => {
  try {
    const billsOfMaterials = await BillOfMaterials.find().populate('items.product');
    res.send(billsOfMaterials);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Get a specific bill of materials by ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const billOfMaterials = await BillOfMaterials.findById(req.params.id).populate('items.product');
    if (!billOfMaterials) {
      return res.status(404).send();
    }
    res.send(billOfMaterials);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Update an existing bill of materials
router.patch('/:id', async (req: Request, res: Response) => {
  try {
    const billOfMaterials = await BillOfMaterials.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!billOfMaterials) {
      return res.status(404).send();
    }
    res.send(billOfMaterials);
  } catch (error) {
    res.status(400).send(error);
  }
});

// Delete a bill of materials
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const billOfMaterials = await BillOfMaterials.findByIdAndDelete(req.params.id);
    if (!billOfMaterials) {
      return res.status(404).send();
    }
    res.send(billOfMaterials);
  } catch (error) {
    res.status(500).send(error);
  }
});

export default router;