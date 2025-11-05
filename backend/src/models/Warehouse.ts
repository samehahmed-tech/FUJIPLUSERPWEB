import mongoose, { Schema, Document } from 'mongoose';

export interface IWarehouse extends Document {
  warehouseId: string;
  name: string;
  location?: string;
  manager?: string;
  type: mongoose.Schema.Types.ObjectId;
  notes?: string;
}

const WarehouseSchema: Schema = new Schema({
  warehouseId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  location: { type: String },
  manager: { type: String },
  type: { type: Schema.Types.ObjectId, ref: 'WarehouseType' },
  notes: { type: String },
});

export default mongoose.model<IWarehouse>('Warehouse', WarehouseSchema);