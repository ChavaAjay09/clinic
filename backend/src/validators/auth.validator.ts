import { z } from 'zod';

const mobileSchema = z
  .string()
  .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number');

export const sendOtpSchema = z.object({
  body: z.object({
    mobile: mobileSchema,
  }),
});

export const verifyOtpSchema = z.object({
  body: z.object({
    mobile: mobileSchema,
    otp: z.string().length(6, 'OTP must be 6 digits'),
  }),
});

export const registerUserSchema = z.object({
  body: z.object({
    mobile: mobileSchema,
    name: z.string().min(2, 'Name must be at least 2 characters'),
    role: z.enum(['super_admin', 'clinic_admin', 'doctor', 'receptionist']),
    email: z.string().email().optional(),
    clinicId: z.string().optional(),
    branchId: z.string().optional(),
  }),
});
