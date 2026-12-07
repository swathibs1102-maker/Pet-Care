import mongoose from 'mongoose';

const petSchema = new mongoose.Schema(
  {
    petId: { type: String, required: true, unique: true, trim: true },
    petName: { type: String, required: true, trim: true },
    petType: { type: String, required: true, trim: true },
    breed: { type: String, required: true, trim: true },
    age: { type: String, required: true, trim: true },
    gender: { type: String, enum: ['Male', 'Female'], required: true },
    weight: { type: String, required: true, trim: true },
    petPhoto: { type: String, default: '/images/pet-dog-golden.jpg' },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Owner',
      required: true,
    },
  },
  { timestamps: true }
);

petSchema.set('toJSON', {
  versionKey: false,
  transform: (_, ret) => {
    ret.id = ret._id.toString();
    ret.ownerId = ret.ownerId?.toString();
    delete ret._id;
    return ret;
  },
});

export default mongoose.model('Pet', petSchema);
