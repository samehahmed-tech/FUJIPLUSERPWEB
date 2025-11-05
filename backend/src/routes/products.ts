import express, { Request, Response } from 'express';
import mongoose from 'mongoose';
import Product from '../models/Product';
import InventoryMovement from '../models/InventoryMovement';

const router = express.Router();

// Create a new product
router.post('/', async (req: Request, res: Response) => {
  try {
    const count = await Product.countDocuments();
    const code = `item${(count + 1).toString().padStart(3, '0')}`;
    const product = new Product({ ...req.body, _id: code });
    await product.save();
    const populated = await Product.findById(product._id).populate('warehouse');
    res.status(201).send(populated);
  } catch (error) {
    res.status(400).send(error);
  }
});

// Get all products
router.get('/', async (req: Request, res: Response) => {
  try {
    const filter: any = {};
    if (req.query.warehouse) {
      filter.warehouse = req.query.warehouse;
    }
    if (req.query.final === 'true') {
      filter.isFinalProduct = true;
    }
    // Note: totalQuantity is not calculated here. The original implementation was restored.
    // The frontend will fallback to the 'quantity' field on the product.
    const products = await Product.find(filter).populate('warehouse');
    res.send(products);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Get a specific product by ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const product = await Product.findById(req.params.id).populate('warehouse');
    if (!product) {
      return res.status(404).send();
    }
    res.send(product);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Update an existing product
router.patch('/:id', async (req: Request, res: Response) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('warehouse');
    if (!product) {
      return res.status(404).send();
    }
    res.send(product);
  } catch (error) {
    res.status(400).send(error);
  }
});

// Delete a product
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).send();
    }
    res.send(product);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Bulk import products
router.post('/bulk-import', async (req: Request, res: Response) => {
    const { products } = req.body;
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        let count = await Product.countDocuments().session(session);
        const createdProducts = [];

        for (const p of products) {
            const code = `item${(count + 1).toString().padStart(3, '0')}`;
            const newProduct = new Product({
                _id: code,
                name: p.name,
                price: p.price,
                quantity: p.quantity, // Set initial quantity, though movements are canonical
                warehouse: p.warehouseId,
            });
            await newProduct.save({ session });

            if (p.quantity > 0) {
                const movement = new InventoryMovement({
                    product: newProduct._id,
                    toWarehouse: p.warehouseId,
                    quantity: p.quantity,
                    movementType: 'ADJUST',
                    note: 'رصيد افتتاحي عند الاستيراد',
                });
                await movement.save({ session });
            }
            createdProducts.push(newProduct);
            count++;
        }

        await session.commitTransaction();
        res.status(201).send({ message: 'Products imported successfully', data: createdProducts });
    } catch (error) {
        await session.abortTransaction();
        res.status(500).send({ message: 'Failed to import products', error });
    } finally {
        session.endSession();
    }
});

export default router;
