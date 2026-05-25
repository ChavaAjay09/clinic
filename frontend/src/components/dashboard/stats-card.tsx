"use client";

import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  gradient?: string;
  delay?: number;
}

export function StatsCard({
  title,
  value,
  icon: Icon,
  trend,
  gradient = "from-emerald-500 to-teal-600",
  delay = 0,
}: StatsCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: delay * 0.08, type: "spring", stiffness: 120 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
    >
      <div className="overflow-hidden rounded-2xl border border-white/20 bg-white/75 dark:bg-slate-900/55 backdrop-blur-xl shadow-xl">
        <div className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">{title}</p>
              <motion.p
                className="mt-2 text-3xl font-bold tracking-tight bg-gradient-to-r from-emerald-700 to-teal-600 dark:from-emerald-400 dark:to-teal-300 bg-clip-text text-transparent"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: delay * 0.1 + 0.2 }}
              >
                {value}
              </motion.p>
              {trend && <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-400">{trend}</p>}
            </div>
            <motion.div
              className={cn("rounded-xl bg-gradient-to-br p-3 shadow-lg", gradient)}
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            >
              <Icon className="h-5 w-5 text-white" />
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
