import mongoose, { Schema, Document } from 'mongoose';

export interface ITreasury extends Document {
  name: string;
  type: mongoose.Schema.Types.ObjectId;
  openingBalance: number;
  notes?: string;
}

const TreasurySchema: Schema = new Schema({
  name: { type: String, required: true },
  type: { type: Schema.Types.ObjectId, ref: 'TreasuryType', required: true },
  openingBalance: { type: Number, required: true, default: 0 },
  notes: { type: String },
});

export default mongoose.model<ITreasury>('Treasury', TreasurySchema);


