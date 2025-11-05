import mongoose, { Schema, Document } from 'mongoose';

export interface IAccount extends Document {
  name: string;
  email: string;
  password: string;
  role: string;
}

const AccountSchema: Schema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'user' },
});

export default mongoose.model<IAccount>('Account', AccountSchema);