import type { BackgroundVariant } from "@/components/shared/animated-background";
import type { UserRole } from "@/types";

export const getRoleBackground = (role?: UserRole): BackgroundVariant => {
  switch (role) {
    case "super_admin":
      return "admin";
    case "clinic_admin":
      return "dashboard";
    case "doctor":
      return "doctor";
    case "receptionist":
      return "reception";
    default:
      return "dashboard";
  }
};
