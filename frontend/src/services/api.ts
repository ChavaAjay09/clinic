import axios from "axios";
import { API_URL } from "@/lib/constants";
import { useAuthStore } from "@/store/auth-store";

const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  firebaseLogin: (idToken: string) => api.post("/auth/firebase", { idToken }),
  getProfile: () => api.get("/auth/profile"),
};

export const clinicApi = {
  getAll: (params?: Record<string, string>) => api.get("/clinics", { params }),
  getById: (id: string) => api.get(`/clinics/${id}`),
  getMy: () => api.get("/clinics/my"),
  updateStatus: (id: string, status: string) => api.patch(`/clinics/${id}/status`, { status }),
  updateProfile: (data: Record<string, string>) => api.patch("/clinics/profile", data),
  create: (data: Record<string, string>) => api.post("/clinics", data),
};

export const branchApi = {
  getAll: () => api.get("/branches"),
  create: (data: Record<string, string>) => api.post("/branches", data),
  update: (id: string, data: Record<string, string>) => api.patch(`/branches/${id}`, data),
  delete: (id: string) => api.delete(`/branches/${id}`),
};

export const doctorApi = {
  getAll: (params?: Record<string, string>) => api.get("/doctors", { params }),
  getMe: () => api.get("/doctors/me"),
  create: (data: FormData) => api.post("/doctors", data, { headers: { "Content-Type": "multipart/form-data" } }),
  update: (id: string, data: FormData) => api.patch(`/doctors/${id}`, data, { headers: { "Content-Type": "multipart/form-data" } }),
};

export const staffApi = {
  getAll: () => api.get("/staff"),
  create: (data: Record<string, string>) => api.post("/staff", data),
  update: (id: string, data: Record<string, string>) => api.patch(`/staff/${id}`, data),
  delete: (id: string) => api.delete(`/staff/${id}`),
};

export const patientApi = {
  getAll: (params?: Record<string, string>) => api.get("/patients", { params }),
  getById: (id: string) => api.get(`/patients/${id}`),
  create: (data: Record<string, unknown>) => api.post("/patients", data),
  update: (id: string, data: Record<string, unknown>) => api.patch(`/patients/${id}`, data),
};

export const appointmentApi = {
  getAll: (params?: Record<string, string>) => api.get("/appointments", { params }),
  getToday: () => api.get("/appointments/today"),
  getQueue: () => api.get("/appointments/queue"),
  create: (data: Record<string, string>) => api.post("/appointments", data),
  updateStatus: (id: string, data: { status: string; notes?: string }) =>
    api.patch(`/appointments/${id}/status`, data),
};

export const prescriptionApi = {
  getAll: (params?: Record<string, string>) => api.get("/prescriptions", { params }),
  create: (data: FormData) =>
    api.post("/prescriptions", data, { headers: { "Content-Type": "multipart/form-data" } }),
};

export const analyticsApi = {
  getSuperAdmin: () => api.get("/analytics/super-admin"),
  getClinic: () => api.get("/analytics/clinic"),
};

export default api;
