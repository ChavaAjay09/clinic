"use client";

import { motion } from "framer-motion";
import { getRoleBackground } from "@/lib/role-background";
import type { UserRole } from "@/types";

const HOSPITAL_IMAGE =
  "https://images.unsplash.com/photo-1519494026892-80bbd65d0a0b?auto=format&fit=crop&w=2400&q=80";

const roleOverlay: Record<string, string> = {
  super_admin: "from-blue-950/85 via-slate-900/88 to-indigo-950/90",
  clinic_admin: "from-emerald-950/80 via-slate-900/85 to-teal-950/88",
  doctor: "from-teal-950/82 via-slate-900/86 to-cyan-950/88",
  receptionist: "from-amber-950/75 via-slate-900/85 to-orange-950/80",
  dashboard: "from-slate-950/82 via-slate-900/88 to-emerald-950/85",
};

export function DashboardBackground({ role }: { role?: UserRole }) {
  const variant = role ? getRoleBackground(role) : "dashboard";
  const overlay = roleOverlay[role || variant] || roleOverlay.dashboard;

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105"
        style={{ backgroundImage: `url(${HOSPITAL_IMAGE})` }}
      />
      <div className={`absolute inset-0 bg-gradient-to-br ${overlay}`} />
      <motion.div
        className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl"
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 8, repeat: Infinity }}
      />
      <motion.div
        className="absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-cyan-500/15 blur-3xl"
        animate={{ scale: [1.1, 1, 1.1], opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 10, repeat: Infinity }}
      />
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: "48px 48px",
        }}
      />
    </div>
  );
}
