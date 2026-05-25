import mongoose, { Document, Schema } from 'mongoose';

export interface IOtpVerification extends Document {
  mobile: string;
  otp: string;
  expiresAt: Date;
  isUsed: boolean;
  createdAt: Date;
}

const otpSchema = new Schema<IOtpVerification>(
  {
    mobile: { type: String, required: true, index: true },
    otp: { type: String, required: true },
    expiresAt: { type: Date, required: true, index: true },
    isUsed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

otpSchema.index({ mobile: 1, isUsed: 1 });

export const OtpVerification = mongoose.model<IOtpVerification>(
  'OtpVerification',
  otpSchema
);
