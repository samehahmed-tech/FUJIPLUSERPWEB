import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ITransaction extends Document {
  type: string; // e.g., "payment", "receipt"
  amount: number;
  date: Date;
  account: Types.ObjectId; // Reference to Account model
}

const TransactionSchema: Schema = new Schema({
  type: { type: String, required: true },
  amount: { type: Number, required: true },
  date: { type: Date, required: true },
  account: { type: Schema.Types.ObjectId, required: true, ref: 'Account' }, // Reference to Account model
});

export default mongoose.model<ITransaction>('Transaction', TransactionSchema);