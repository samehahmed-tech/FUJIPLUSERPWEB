import express, { Request, Response } from 'express';
import Account from '../models/Account';

const router = express.Router();

// Create a new account
router.post('/', async (req: Request, res: Response) => {
  try {
    const account = new Account(req.body);
    await account.save();
    res.status(201).send(account);
  } catch (error) {
    res.status(400).send(error);
  }
});

// Get all accounts
router.get('/', async (req: Request, res: Response) => {
  try {
    const accounts = await Account.find();
    res.send(accounts);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Get a specific account by ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const account = await Account.findById(req.params.id);
    if (!account) {
      return res.status(404).send();
    }
    res.send(account);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Update an existing account
router.patch('/:id', async (req: Request, res: Response) => {
  try {
    const account = await Account.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!account) {
      return res.status(404).send();
    }
    res.send(account);
  } catch (error) {
    res.status(400).send(error);
  }
});

// Delete an account
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const account = await Account.findByIdAndDelete(req.params.id);
    if (!account) {
      return res.status(404).send();
    }
    res.send(account);
  } catch (error) {
    res.status(500).send(error);
  }
});

export default router;