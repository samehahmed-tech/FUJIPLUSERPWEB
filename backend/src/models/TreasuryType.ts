import mongoose, { Schema, Document } from 'mongoose';

export interface ITreasuryType extends Document {
  name: string;
}

const TreasuryTypeSchema: Schema = new Schema({
  name: { type: String, required: true, unique: true },
});

export default mongoose.model<ITreasuryType>('TreasuryType', TreasuryTypeSchema);
