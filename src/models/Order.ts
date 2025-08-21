import mongoose, { Schema, Document } from 'mongoose';

export interface IOrder extends Document {
  customer: mongoose.Schema.Types.ObjectId;
  shop: mongoose.Schema.Types.ObjectId;
  products: { product: mongoose.Schema.Types.ObjectId; quantity: number }[];
  status: 'pending' | 'accepted' | 'delivered';
  paymentMethod: 'COD';
  totalPrice: number;
}

const OrderSchema: Schema = new Schema({
  customer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  shop: { type: Schema.Types.ObjectId, ref: 'Shop', required: true },
  products: [
    {
      product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
      quantity: { type: Number, default: 1 },
    },
  ],
  status: { type: String, enum: ['pending','accepted','delivered'], default: 'pending' },
  paymentMethod: { type: String, enum: ['COD'], default: 'COD' },
  totalPrice: { type: Number, required: true },
}, { timestamps: true });

export default mongoose.model<IOrder>('Order', OrderSchema);
