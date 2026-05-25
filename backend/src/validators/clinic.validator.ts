import { z } from 'zod';

export const createClinicSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    email: z.string().email(),
    phone: z.string().min(10),
    address: z.string().min(5),
    city: z.string().min(2),
    state: z.string().min(2),
    pincode: z.string().min(6),
    description: z.string().optional(),
    registrationNumber: z.string().optional(),
  }),
});

export const updateClinicStatusSchema = z.object({
  params: z.object({ id: z.string() }),
  body: z.object({
    status: z.enum(['pending', 'approved', 'on_hold', 'rejected']),
  }),
});

export const updateClinicProfileSchema = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
    email: z.string().email().optional(),
    phone: z.string().optional(),
    address: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    pincode: z.string().optional(),
    description: z.string().optional(),
    registrationNumber: z.string().optional(),
  }),
});
