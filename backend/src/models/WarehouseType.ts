import mongoose, { Schema, Document } from 'mongoose';

export interface IWarehouseType extends Document {
  name: string;
}

const WarehouseTypeSchema: Schema = new Schema({
  name: { type: String, required: true, unique: true },
});

export default mongoose.model<IWarehouseType>('WarehouseType', WarehouseTypeSchema);
