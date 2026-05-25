export type UserRole = "super_admin" | "clinic_admin" | "doctor" | "receptionist";

export interface User {
  id: string;
  mobile: string;
  name: string;
  email?: string;
  role: UserRole;
  clinicId?: string;
  branchId?: string;
}

export interface Clinic {
  _id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  status: "pending" | "approved" | "on_hold" | "rejected";
  adminId?: { name: string; mobile: string; email?: string };
  description?: string;
  createdAt: string;
}

export interface Patient {
  _id: string;
  name: string;
  mobile: string;
  email?: string;
  age: number;
  gender: string;
  address?: string;
  bloodGroup?: string;
  medicalHistory?: string;
}

export interface Doctor {
  _id: string;
  userId: { name: string; mobile: string; email?: string };
  specialization: string;
  qualification: string;
  experience: number;
  consultationFee: number;
  isAvailable: boolean;
  branchId?: { name: string };
}

export interface Appointment {
  _id: string;
  token: string;
  queueNumber: number;
  status: string;
  symptoms?: string;
  notes?: string;
  fee: number;
  appointmentDate: string;
  patientId: Patient;
  doctorId: Doctor;
}

export interface AnalyticsOverview {
  totalClinics?: number;
  activeClinics?: number;
  pendingClinics?: number;
  totalDoctors?: number;
  totalAppointments?: number;
  totalPatients?: number;
  todayAppointments?: number;
  completedToday?: number;
  inQueueToday?: number;
  totalStaff?: number;
}

export interface ChartDataPoint {
  date: string;
  appointments?: number;
  revenue?: number;
  patients?: number;
  newPatients?: number;
}
