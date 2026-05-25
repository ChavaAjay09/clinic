import mongoose, { Document, Schema } from 'mongoose';

export type UserRole = 'super_admin' | 'clinic_admin' | 'doctor' | 'receptionist';

export interface IUser extends Document {
  mobile: string;
  name: string;
  email?: string;
  role: UserRole;
  clinicId?: mongoose.Types.ObjectId;
  branchId?: mongoose.Types.ObjectId;
  isActive: boolean;
  avatar?: string;
  firebaseUid?: string;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    mobile: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: [/^[6-9]\d{9}$/, 'Please enter a valid 10-digit mobile number'],
    },
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    role: {
      type: String,
      enum: ['super_admin', 'clinic_admin', 'doctor', 'receptionist'],
      required: true,
    },
    clinicId: { type: Schema.Types.ObjectId, ref: 'Clinic', index: true },
    branchId: { type: Schema.Types.ObjectId, ref: 'Branch', index: true },
    isActive: { type: Boolean, default: true },
    avatar: { type: String },
    firebaseUid: { type: String, sparse: true, index: true },
  },
  { timestamps: true }
);

userSchema.index({ role: 1 });
userSchema.index({ clinicId: 1, role: 1 });

export const User = mongoose.model<IUser>('User', userSchema);
