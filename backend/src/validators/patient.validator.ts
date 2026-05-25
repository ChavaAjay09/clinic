import { z } from 'zod';

export const createPatientSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    mobile: z.string().regex(/^[6-9]\d{9}$/),
    email: z.string().email().optional(),
    age: z.number().min(0).max(150),
    gender: z.enum(['male', 'female', 'other']),
    address: z.string().optional(),
    bloodGroup: z.string().optional(),
    medicalHistory: z.string().optional(),
  }),
});
