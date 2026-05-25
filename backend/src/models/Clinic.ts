import mongoose, { Document, Schema } from 'mongoose';

export type ClinicStatus = 'pending' | 'approved' | 'on_hold' | 'rejected';

export interface IClinic extends Document {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  logo?: string;
  status: ClinicStatus;
  adminId: mongoose.Types.ObjectId;
  description?: string;
  registrationNumber?: string;
  createdAt: Date;
  updatedAt: Date;
}

const clinicSchema = new Schema<IClinic>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    logo: { type: String },
    status: {
      type: String,
      enum: ['pending', 'approved', 'on_hold', 'rejected'],
      default: 'pending',
      index: true,
    },
    adminId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    description: { type: String },
    registrationNumber: { type: String },
  },
  { timestamps: true }
);

clinicSchema.index({ name: 'text', city: 'text', email: 'text' });

export const Clinic = mongoose.model<IClinic>('Clinic', clinicSchema);
