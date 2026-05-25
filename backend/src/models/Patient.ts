import mongoose, { Document, Schema } from 'mongoose';

export interface IPatient extends Document {
  clinicId: mongoose.Types.ObjectId;
  name: string;
  mobile: string;
  email?: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  address?: string;
  bloodGroup?: string;
  medicalHistory?: string;
  registeredBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const patientSchema = new Schema<IPatient>(
  {
    clinicId: { type: Schema.Types.ObjectId, ref: 'Clinic', required: true, index: true },
    name: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    age: { type: Number, required: true, min: 0, max: 150 },
    gender: { type: String, enum: ['male', 'female', 'other'], required: true },
    address: { type: String },
    bloodGroup: { type: String },
    medicalHistory: { type: String },
    registeredBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

patientSchema.index({ name: 'text', mobile: 'text' });
patientSchema.index({ clinicId: 1, mobile: 1 });

export const Patient = mongoose.model<IPatient>('Patient', patientSchema);
