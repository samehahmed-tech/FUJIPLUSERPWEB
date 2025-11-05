import express, { Request, Response } from 'express';
import WorkOrder from '../models/WorkOrder';
import BillOfMaterials from '../models/BillOfMaterials';
import Product from '../models/Product';
import InventoryMovement from '../models/InventoryMovement';

const router = express.Router();

// Create a new work order
router.post('/', async (req: Request, res: Response) => {
  try {
    const workOrder = new WorkOrder(req.body);
    workOrder.status = 'raw'; // Start at raw materials stage
    await workOrder.save();

    // Calculate total cost from BOM components
    const bomDoc = await BillOfMaterials.findById(workOrder.bom).populate('items.product');
    if (bomDoc) {
      let totalCost = 0;
      for (const item of bomDoc.items) {
        const product = item.product as any; // Type assertion for populated product
        totalCost += product.price * item.quantity * workOrder.quantity;
      }
      workOrder.totalCost = totalCost;
      await workOrder.save();
    }

    // Initially, only create the work order - stages will be progressed manually
    res.status(201).send(workOrder);
  } catch (error) {
    res.status(400).send(error);
  }
});

// Get all work orders
router.get('/', async (req: Request, res: Response) => {
  try {
    const workOrders = await WorkOrder.find().populate('bom');
    res.send(workOrders);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Get a specific work order by ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const workOrder = await WorkOrder.findById(req.params.id).populate('bom');
    if (!workOrder) {
      return res.status(404).send();
    }
    res.send(workOrder);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Update an existing work order
router.patch('/:id', async (req: Request, res: Response) => {
  try {
    const workOrder = await WorkOrder.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!workOrder) {
      return res.status(404).send();
    }
    res.send(workOrder);
  } catch (error) {
    res.status(400).send(error);
  }
});

// Delete a work order
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const workOrder = await WorkOrder.findByIdAndDelete(req.params.id);
    if (!workOrder) {
      return res.status(404).send();
    }
    res.send(workOrder);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Progress to next stage
router.patch('/:id/progress', async (req: Request, res: Response) => {
  try {
    const workOrder = await WorkOrder.findById(req.params.id).populate('bom');
    if (!workOrder) {
      return res.status(404).send({ error: 'Work order not found' });
    }

    const { rawWarehouse, manufacturingWarehouse, testingWarehouse, salesWarehouse, product } = req.body;
    const nextStatus = getNextStatus(workOrder.status);

    if (!nextStatus) {
      return res.status(400).send({ error: 'Work order is already completed' });
    }

    // Execute movements based on current status
    switch (workOrder.status) {
      case 'raw':
      // Consume raw materials (prefer per-item warehouse, fallback to provided rawWarehouse, then workOrder.rawWarehouse)
      const bomDoc = await BillOfMaterials.findById(workOrder.bom);
        if (bomDoc) {
          for (const item of bomDoc.items) {
          const sourceWarehouse = (item as any).warehouse || rawWarehouse || (workOrder as any).rawWarehouse;
            await InventoryMovement.create({
              product: item.product,
              quantity: -item.quantity * workOrder.quantity, // consume
            fromWarehouse: sourceWarehouse,
              movementType: 'CONSUME',
              workOrder: workOrder._id,
              note: 'سحب مكون خام للانتاج'
            });
          }
        }
        break;

      case 'manufacturing':
        // First, add to manufacturing warehouse (produce)
        await InventoryMovement.create({
          product,
          quantity: workOrder.quantity,
          toWarehouse: manufacturingWarehouse,
          movementType: 'PRODUCE',
          workOrder: workOrder._id,
          note: 'تخزين المنتج نصف المصنع في مخزن التصنيع'
        });
        // Then move to testing warehouse
        await InventoryMovement.create({
          product,
          quantity: workOrder.quantity,
          fromWarehouse: manufacturingWarehouse,
          toWarehouse: testingWarehouse,
          movementType: 'TRANSFER',
          workOrder: workOrder._id,
          note: 'نقل المنتج للاختبار'
        });
        break;

      case 'testing':
        // Move to sales warehouse and complete
        await InventoryMovement.create({
          product,
          quantity: workOrder.quantity,
          fromWarehouse: testingWarehouse,
          toWarehouse: salesWarehouse,
          movementType: 'TRANSFER',
          workOrder: workOrder._id,
          note: 'ترحيل المنتج لمخزن المبيعات بعد الاختبار'
        });
        workOrder.endDate = new Date();
        break;
    }

    // Update status
    workOrder.status = nextStatus;
    await workOrder.save();

    res.send(workOrder);
  } catch (error) {
    res.status(400).send(error);
  }
});

// Helper function to get next status
function getNextStatus(currentStatus: string): 'raw' | 'manufacturing' | 'testing' | 'completed' | null {
  switch (currentStatus) {
    case 'raw': return 'manufacturing';
    case 'manufacturing': return 'testing';
    case 'testing': return 'completed';
    default: return null;
  }
}

export default router;