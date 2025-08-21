import mongoose, { Schema, Document } from 'mongoose';

export interface IProduct extends Document {
  shop: mongoose.Schema.Types.ObjectId;
  name: string;
  description: string;
  price: number;
  imageUrl?: string;
}

const ProductSchema: Schema = new Schema({
  shop: { type: Schema.Types.ObjectId, ref: 'Shop', required: true },
  name: { type: String, required: true },
  description: { type: String },
  price: { type: Number, required: true },
  imageUrl: { type: String },
});

export default mongoose.model<IProduct>('Product', ProductSchema);
