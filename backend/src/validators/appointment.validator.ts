import { z } from 'zod';

export const createAppointmentSchema = z.object({
  body: z.object({
    patientId: z.string(),
    doctorId: z.string(),
    branchId: z.string().optional(),
    appointmentDate: z.string().optional(),
    symptoms: z.string().optional(),
    fee: z.number().optional(),
  }),
});

export const updateAppointmentStatusSchema = z.object({
  params: z.object({ id: z.string() }),
  body: z.object({
    status: z.enum(['in_queue', 'in_progress', 'completed', 'cancelled']),
    notes: z.string().optional(),
  }),
});
