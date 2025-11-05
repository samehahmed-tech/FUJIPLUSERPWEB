import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IWorkOrder extends Document {
  name: string;
  bom: Types.ObjectId; // Reference to BillOfMaterials model
  quantity: number;
  startDate?: Date;
  endDate?: Date;
  status: 'raw' | 'manufacturing' | 'testing' | 'completed'; // Current manufacturing stage
  totalCost?: number; // Total cost of materials used
  product: string;
  rawWarehouse: Types.ObjectId;
  manufacturingWarehouse: Types.ObjectId;
  testingWarehouse: Types.ObjectId;
  salesWarehouse: Types.ObjectId;
}

const WorkOrderSchema: Schema = new Schema({
  name: { type: String, required: true },
  bom: { type: Schema.Types.ObjectId, required: true, ref: 'BillOfMaterials' }, // Reference to BillOfMaterials model
  quantity: { type: Number, required: true },
  startDate: { type: Date },
  endDate: { type: Date },
  status: { type: String, required: true, enum: ['raw', 'manufacturing', 'testing', 'completed'], default: 'raw' },
  totalCost: { type: Number, default: 0 },
  product: { type: String, required: true, ref: 'Product' },
  rawWarehouse: { type: Schema.Types.ObjectId, required: true, ref: 'Warehouse' },
  manufacturingWarehouse: { type: Schema.Types.ObjectId, required: true, ref: 'Warehouse' },
  testingWarehouse: { type: Schema.Types.ObjectId, required: true, ref: 'Warehouse' },
  salesWarehouse: { type: Schema.Types.ObjectId, required: true, ref: 'Warehouse' },
});

export default mongoose.model<IWorkOrder>('WorkOrder', WorkOrderSchema);