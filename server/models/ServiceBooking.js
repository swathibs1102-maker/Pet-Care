import mongoose from 'mongoose';

const serviceBookingSchema = new mongoose.Schema(
  {
    bookingId: { type: String, required: true, unique: true, trim: true },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Owner',
      required: true,
    },
    petId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Pet',
      required: true,
    },
    serviceCategoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ServiceCategory',
      required: true,
    },
    bookingDate: { type: String, required: true },
    bookingTime: { type: String, required: true },
    serviceProvider: { type: String, required: true, trim: true },
    bookingStatus: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Completed', 'Cancelled'],
      default: 'Pending',
    },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

serviceBookingSchema.set('toJSON', {
  versionKey: false,
  transform: (_, ret) => {
    ret.id = ret._id.toString();
    ret.ownerId = ret.ownerId?.toString();
    ret.petId = ret.petId?.toString();
    ret.serviceCategoryId = ret.serviceCategoryId?.toString();
    delete ret._id;
    return ret;
  },
});

export default mongoose.model('ServiceBooking', serviceBookingSchema);
