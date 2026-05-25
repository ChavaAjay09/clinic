export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export const ROLES = {
  SUPER_ADMIN: "super_admin",
  CLINIC_ADMIN: "clinic_admin",
  DOCTOR: "doctor",
  RECEPTIONIST: "receptionist",
} as const;

export const ROLE_LABELS: Record<string, string> = {
  super_admin: "Super Admin",
  clinic_admin: "Clinic Admin",
  doctor: "Doctor",
  receptionist: "Receptionist",
};

export const APPOINTMENT_STATUS: Record<string, { label: string; color: string }> = {
  in_queue: { label: "In Queue", color: "bg-amber-500/10 text-amber-600" },
  in_progress: { label: "In Progress", color: "bg-blue-500/10 text-blue-600" },
  completed: { label: "Completed", color: "bg-emerald-500/10 text-emerald-600" },
  cancelled: { label: "Cancelled", color: "bg-red-500/10 text-red-600" },
};

export const CLINIC_STATUS: Record<string, { label: string; color: string }> = {
  pending: { label: "Pending", color: "bg-amber-500/10 text-amber-600" },
  approved: { label: "Approved", color: "bg-emerald-500/10 text-emerald-600" },
  on_hold: { label: "On Hold", color: "bg-orange-500/10 text-orange-600" },
  rejected: { label: "Rejected", color: "bg-red-500/10 text-red-600" },
};

export const DASHBOARD_ROUTES: Record<string, string> = {
  super_admin: "/dashboard/super-admin",
  clinic_admin: "/dashboard/clinic-admin",
  doctor: "/dashboard/doctor",
  receptionist: "/dashboard/receptionist",
};
