import mongoose, { Document, Schema } from 'mongoose';

export type AppointmentStatus = 'in_queue' | 'in_progress' | 'completed' | 'cancelled';

export interface IAppointment extends Document {
  clinicId: mongoose.Types.ObjectId;
  branchId?: mongoose.Types.ObjectId;
  patientId: mongoose.Types.ObjectId;
  doctorId: mongoose.Types.ObjectId;
  token: string;
  queueNumber: number;
  appointmentDate: Date;
  status: AppointmentStatus;
  symptoms?: string;
  notes?: string;
  fee: number;
  createdBy: mongoose.Types.ObjectId;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const appointmentSchema = new Schema<IAppointment>(
  {
    clinicId: { type: Schema.Types.ObjectId, ref: 'Clinic', required: true, index: true },
    branchId: { type: Schema.Types.ObjectId, ref: 'Branch', index: true },
    patientId: { type: Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
    doctorId: { type: Schema.Types.ObjectId, ref: 'Doctor', required: true, index: true },
    token: { type: String, required: true },
    queueNumber: { type: Number, required: true },
    appointmentDate: { type: Date, required: true, index: true },
    status: {
      type: String,
      enum: ['in_queue', 'in_progress', 'completed', 'cancelled'],
      default: 'in_queue',
      index: true,
    },
    symptoms: { type: String },
    notes: { type: String },
    fee: { type: Number, default: 0 },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

appointmentSchema.index({ clinicId: 1, appointmentDate: 1, status: 1 });
appointmentSchema.index({ doctorId: 1, appointmentDate: 1 });

export const Appointment = mongoose.model<IAppointment>('Appointment', appointmentSchema);
