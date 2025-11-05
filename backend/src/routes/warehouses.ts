import express, { Request, Response } from 'express';
import Warehouse from '../models/Warehouse';
import WarehouseType from '../models/WarehouseType';
import InventoryMovement from '../models/InventoryMovement';

const router = express.Router();

// Create a new warehouse
router.post('/', async (req: Request, res: Response) => {
  try {
    const count = await Warehouse.countDocuments();
    const warehouseId = `store${(count + 1).toString().padStart(3, '0')}`;
    const payload: any = { ...req.body, warehouseId };
    // Map type name to WarehouseType ObjectId if provided as string
    if (payload.type && typeof payload.type === 'string') {
      const typeName = payload.type;
      let wt = await WarehouseType.findOne({ name: typeName });
      if (!wt) {
        wt = await WarehouseType.create({ name: typeName });
      }
      payload.type = wt._id;
    }
    const warehouse = new Warehouse(payload);
    await warehouse.save();
    const populated = await Warehouse.findById(warehouse._id).populate('type');
    res.status(201).send(populated);
  } catch (error) {
    res.status(400).send(error);
  }
});

// Get all warehouses
router.get('/', async (req: Request, res: Response) => {
  try {
    const warehouses = await Warehouse.find().populate('type');
    res.send(warehouses);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Get a specific warehouse by ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const warehouse = await Warehouse.findById(req.params.id).populate('type');
    if (!warehouse) {
      return res.status(404).send();
    }
    res.send(warehouse);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Update an existing warehouse
router.patch('/:id', async (req: Request, res: Response) => {
  try {
    const payload: any = { ...req.body };
    if (payload.type && typeof payload.type === 'string') {
      const typeName = payload.type;
      let wt = await WarehouseType.findOne({ name: typeName });
      if (!wt) {
        wt = await WarehouseType.create({ name: typeName });
      }
      payload.type = wt._id;
    }
    const warehouse = await Warehouse.findByIdAndUpdate(req.params.id, payload, { new: true, runValidators: true }).populate('type');
    if (!warehouse) {
      return res.status(404).send();
    }
    res.send(warehouse);
  } catch (error) {
    res.status(400).send(error);
  }
});

// Delete a warehouse
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const warehouse = await Warehouse.findByIdAndDelete(req.params.id);
    if (!warehouse) {
      return res.status(404).send();
    }
    res.send(warehouse);
  } catch (error) {
    res.status(500).send(error);
  }
});

// --- Inventory Movements API ---
// Create a stock movement (internal API: from manufacturing or inventory ops)
router.post('/movements', async (req, res) => {
  try {
    const move = new InventoryMovement(req.body);
    await move.save();
    res.status(201).json(move);
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    res.status(400).json({ error: msg });
  }
});

// List movements: can filter by product, warehouse, workOrder
router.get('/movements', async (req, res) => {
  try {
    const query: Record<string, any> = {};
    if (req.query.product) query['product'] = req.query.product;
    if (req.query.fromWarehouse) query['fromWarehouse'] = req.query.fromWarehouse;
    if (req.query.toWarehouse) query['toWarehouse'] = req.query.toWarehouse;
    if (req.query.workOrder) query['workOrder'] = req.query.workOrder;
    const moves = await InventoryMovement.find(query)
      .populate('product fromWarehouse toWarehouse workOrder')
      .sort('-createdAt');
    res.json(moves);
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    res.status(500).json({ error: msg });
  }
});

export default router;