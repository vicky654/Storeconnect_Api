import mongoose, { Schema, Document } from 'mongoose';

export interface IShop extends Document {
  owner: mongoose.Schema.Types.ObjectId;
  name: string;
  address: string;
}

const ShopSchema: Schema = new Schema({
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  address: { type: String, required: true },
});

export default mongoose.model<IShop>('Shop', ShopSchema);
