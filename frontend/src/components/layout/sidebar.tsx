"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Building2,
  Users,
  Stethoscope,
  Calendar,
  UserPlus,
  GitBranch,
  ClipboardList,
  FileText,
  Settings,
  Activity,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import type { UserRole } from "@/types";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const navByRole: Record<UserRole, NavItem[]> = {
  super_admin: [
    { href: "/dashboard/super-admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/dashboard/super-admin/clinics", label: "Clinics", icon: Building2 },
  ],
  clinic_admin: [
    { href: "/dashboard/clinic-admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/dashboard/clinic-admin/doctors", label: "Doctors", icon: Stethoscope },
    { href: "/dashboard/clinic-admin/staff", label: "Staff", icon: Users },
    { href: "/dashboard/clinic-admin/branches", label: "Branches", icon: GitBranch },
    { href: "/dashboard/clinic-admin/appointments", label: "Appointments", icon: Calendar },
    { href: "/dashboard/clinic-admin/profile", label: "Profile", icon: Settings },
  ],
  doctor: [
    { href: "/dashboard/doctor", label: "Dashboard", icon: LayoutDashboard },
    { href: "/dashboard/doctor/queue", label: "Patient Queue", icon: ClipboardList },
    { href: "/dashboard/doctor/prescriptions", label: "Prescriptions", icon: FileText },
  ],
  receptionist: [
    { href: "/dashboard/receptionist", label: "Dashboard", icon: LayoutDashboard },
    { href: "/dashboard/receptionist/patients", label: "Patients", icon: UserPlus },
    { href: "/dashboard/receptionist/appointments", label: "Appointments", icon: Calendar },
    { href: "/dashboard/receptionist/queue", label: "Token Queue", icon: Activity },
  ],
};

export function Sidebar() {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const items = user ? navByRole[user.role] || [] : [];

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-white/10 bg-slate-900/75 backdrop-blur-2xl shadow-2xl">
      <div className="flex h-16 items-center gap-2 border-b border-white/10 px-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600">
          <Stethoscope className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-white">ClinicX AI</h1>
          <p className="text-[10px] text-emerald-300/70">Healthcare SaaS</p>
        </div>
      </div>
      <nav className="space-y-1 p-4">
        {items.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                whileHover={{ x: 4 }}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-gradient-to-r from-emerald-500/30 to-teal-500/20 text-white border border-emerald-400/30 shadow-lg shadow-emerald-900/20"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </motion.div>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
