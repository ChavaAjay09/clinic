"use client";

import { motion } from "framer-motion";

export type BackgroundVariant = "landing" | "login" | "dashboard" | "admin" | "doctor" | "reception";

const variantStyles: Record<BackgroundVariant, string> = {
  landing:
    "bg-gradient-to-br from-slate-50 via-emerald-50/80 to-cyan-100/60 dark:from-slate-950 dark:via-emerald-950/40 dark:to-cyan-950/30",
  login:
    "bg-gradient-to-br from-indigo-950 via-slate-900 to-emerald-950 dark:from-black dark:via-indigo-950 dark:to-teal-950",
  dashboard:
    "bg-gradient-to-br from-slate-100 via-white to-emerald-50/40 dark:from-slate-900 dark:via-slate-950 dark:to-emerald-950/20",
  admin:
    "bg-gradient-to-br from-blue-50/80 via-slate-50 to-indigo-50/60 dark:from-slate-950 dark:via-blue-950/30 dark:to-slate-900",
  doctor:
    "bg-gradient-to-br from-teal-50/80 via-white to-cyan-50/50 dark:from-teal-950/20 dark:via-slate-950 dark:to-cyan-950/20",
  reception:
    "bg-gradient-to-br from-amber-50/60 via-white to-orange-50/40 dark:from-amber-950/10 dark:via-slate-950 dark:to-orange-950/10",
};

const orbColors: Record<BackgroundVariant, string[]> = {
  landing: ["bg-emerald-400/30", "bg-teal-400/25", "bg-cyan-400/20"],
  login: ["bg-emerald-500/20", "bg-indigo-500/25", "bg-teal-500/15"],
  dashboard: ["bg-emerald-300/20", "bg-teal-300/15", "bg-slate-300/10"],
  admin: ["bg-blue-400/25", "bg-indigo-400/20", "bg-emerald-400/15"],
  doctor: ["bg-teal-400/25", "bg-cyan-400/20", "bg-emerald-400/15"],
  reception: ["bg-amber-400/20", "bg-orange-400/15", "bg-emerald-400/10"],
};

export function AnimatedBackground({
  variant = "landing",
  className = "",
}: {
  variant?: BackgroundVariant;
  className?: string;
}) {
  const colors = orbColors[variant];

  return (
    <div className={`fixed inset-0 -z-10 overflow-hidden ${variantStyles[variant]} ${className}`}>
      <div
        className="absolute inset-0 opacity-[0.35] dark:opacity-20"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgb(16 185 129 / 0.12) 1px, transparent 0)`,
          backgroundSize: "32px 32px",
        }}
      />
      {colors.map((color, i) => (
        <motion.div
          key={i}
          className={`absolute rounded-full blur-3xl ${color}`}
          style={{
            width: 280 + i * 80,
            height: 280 + i * 80,
            left: `${15 + i * 25}%`,
            top: `${10 + i * 20}%`,
          }}
          animate={{
            x: [0, 40, -30, 0],
            y: [0, -50, 30, 0],
            scale: [1, 1.1, 0.95, 1],
          }}
          transition={{
            duration: 12 + i * 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-background/80 to-transparent"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
      />
    </div>
  );
}
