import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    productName: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Owner',
      required: true,
    },
    items: [orderItemSchema],
    total: { type: Number, required: true, min: 0 },
    date: { type: String, required: true },
  },
  { timestamps: true }
);

orderSchema.set('toJSON', {
  versionKey: false,
  transform: (_, ret) => {
    ret.id = ret._id.toString();
    ret.ownerId = ret.ownerId?.toString();
    if (Array.isArray(ret.items)) {
      ret.items = ret.items.map((item) => ({
        ...item,
        productId: item.productId?.toString(),
      }));
    }
    delete ret._id;
    return ret;
  },
});

export default mongoose.model('Order', orderSchema);
