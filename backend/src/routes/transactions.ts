import express, { Request, Response } from 'express';
import Transaction from '../models/Transaction';

const router = express.Router();

// Create a new transaction
router.post('/', async (req: Request, res: Response) => {
  try {
    const transaction = new Transaction(req.body);
    await transaction.save();
    res.status(201).send(transaction);
  } catch (error) {
    res.status(400).send(error);
  }
});

// Get all transactions
router.get('/', async (req: Request, res: Response) => {
  try {
    const transactions = await Transaction.find().populate('account');
    res.send(transactions);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Get a specific transaction by ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const transaction = await Transaction.findById(req.params.id).populate('account');
    if (!transaction) {
      return res.status(404).send();
    }
    res.send(transaction);
  } catch (error) {
    res.status(500).send(error);
  }
});


// Update an existing transaction
router.patch('/:id', async (req: Request, res: Response) => {
  try {
    const transaction = await Transaction.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!transaction) {
      return res.status(404).send();
    }
    res.send(transaction);
  } catch (error) {
    res.status(400).send(error);
  }
});

// Delete a transaction
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const transaction = await Transaction.findByIdAndDelete(req.params.id);
    if (!transaction) {
      return res.status(404).send();
    }
    res.send(transaction);
  } catch (error) {
    res.status(500).send(error);
  }
});

export default router;