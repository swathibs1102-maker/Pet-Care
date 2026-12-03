import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    productName: { type: String, required: true, trim: true },
    productImage: { type: String, default: '/images/prod-food.jpg' },
    productCategory: {
      type: String,
      enum: [
        'Pet Food',
        'Toys',
        'Shampoo',
        'Soap',
        'Grooming Products',
        'Accessories',
      ],
      required: true,
    },
    price: { type: Number, required: true, min: 0 },
    stockAvailability: { type: Number, required: true, min: 0 },
    productDescription: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

productSchema.set('toJSON', {
  versionKey: false,
  transform: (_, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    return ret;
  },
});

export default mongoose.model('Product', productSchema);
