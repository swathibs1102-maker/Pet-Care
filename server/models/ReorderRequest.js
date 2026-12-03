import mongoose from 'mongoose';

const reorderRequestSchema = new mongoose.Schema(
  {
    reorderId: { type: String, required: true, unique: true, trim: true },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Owner',
      required: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    quantity: { type: Number, required: true, min: 1 },
    requestDate: { type: String, required: true },
    requestStatus: {
      type: String,
      enum: ['Pending', 'Approved', 'Ordered', 'Received', 'Cancelled'],
      default: 'Pending',
    },
    notes: { type: String, default: '' },
    restocked: { type: Boolean, default: false },
  },
  { timestamps: true }
);

reorderRequestSchema.set('toJSON', {
  versionKey: false,
  transform: (_, ret) => {
    ret.id = ret._id.toString();
    ret.ownerId = ret.ownerId?.toString();
    ret.productId = ret.productId?.toString();
    delete ret._id;
    return ret;
  },
});

export default mongoose.model('ReorderRequest', reorderRequestSchema);
