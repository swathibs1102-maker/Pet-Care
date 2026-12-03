import mongoose from 'mongoose';

const vetRecordSchema = new mongoose.Schema(
  {
    recordId: { type: String, required: true, unique: true, trim: true },
    petId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Pet',
      required: true,
    },
    doctorName: { type: String, required: true, trim: true },
    appointmentDate: { type: String, required: true },
    diagnosis: { type: String, required: true, trim: true },
    prescription: { type: String, default: '', trim: true },
    vaccinationDetails: { type: String, default: '', trim: true },
    nextVisitDate: { type: String, default: '' },
  },
  { timestamps: true }
);

vetRecordSchema.set('toJSON', {
  versionKey: false,
  transform: (_, ret) => {
    ret.id = ret._id.toString();
    ret.petId = ret.petId?.toString();
    delete ret._id;
    return ret;
  },
});

export default mongoose.model('VetRecord', vetRecordSchema);
