import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IProduct extends Document {
  _id: string;
  name: string;
  description?: string;
  price: number;
  quantity: number;
  warehouse: Types.ObjectId; // Reference to Warehouse model
  isFinalProduct?: boolean;
}

const ProductSchema: Schema = new Schema({
  _id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  description: { type: String },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true },
  warehouse: { type: Schema.Types.ObjectId, required: true, ref: 'Warehouse' }, // Reference to Warehouse model
  isFinalProduct: { type: Boolean, default: false },
});

export default mongoose.model<IProduct>('Product', ProductSchema);