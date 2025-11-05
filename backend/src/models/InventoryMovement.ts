import mongoose, { Schema, Document } from 'mongoose';

export interface IInventoryMovement extends Document {
  product: string; // Product involved (Product _id is string)
  quantity: number;
  fromWarehouse?: mongoose.Types.ObjectId; // optional, for initial input
  toWarehouse?: mongoose.Types.ObjectId;   // optional, for final output
  movementType: 'CONSUME'|'PRODUCE'|'TRANSFER'|'TESTING'|'ADJUST';
  workOrder?: mongoose.Types.ObjectId; // Reference for manufacturing process
  note?: string;
  createdAt: Date;
}

const InventoryMovementSchema: Schema = new Schema({
  product: { type: String, ref: 'Product', required: true },
  quantity: { type: Number, required: true },
  fromWarehouse: { type: Schema.Types.ObjectId, ref: 'Warehouse' },
  toWarehouse: { type: Schema.Types.ObjectId, ref: 'Warehouse' },
  movementType: { type: String, required: true, enum: ['CONSUME', 'PRODUCE', 'TRANSFER', 'TESTING', 'ADJUST'] },
  workOrder: { type: Schema.Types.ObjectId, ref: 'WorkOrder' },
  note: { type: String },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<IInventoryMovement>('InventoryMovement', InventoryMovementSchema);

