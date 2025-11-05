import mongoose, { Schema, Document } from 'mongoose';

export interface IBillOfMaterials extends Document {
  name: string;
  product?: string; // final product (_id)
  items: {
    product: string; // Reference to Product model (Product _id is string)
    quantity: number;
    warehouse?: mongoose.Types.ObjectId; // optional source warehouse
  }[];
}

const BillOfMaterialsSchema: Schema = new Schema({
  name: { type: String, required: true },
  product: { type: String, ref: 'Product' },
  items: [{
    product: { type: String, required: true, ref: 'Product' }, // Reference to Product model
    quantity: { type: Number, required: true },
    warehouse: { type: Schema.Types.ObjectId, ref: 'Warehouse' },
  }],
});

export default mongoose.model<IBillOfMaterials>('BillOfMaterials', BillOfMaterialsSchema);