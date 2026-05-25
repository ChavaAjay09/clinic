"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function GlassChartCard({
  title,
  subtitle,
  children,
  className,
  delay = 0,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      className={cn(
        "rounded-2xl border border-white/20 bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl shadow-xl",
        className
      )}
    >
      <div className="px-6 pt-5 pb-2 border-b border-white/10">
        <h3 className="text-base font-semibold text-foreground">{title}</h3>
        {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
      </div>
      <div className="p-4">{children}</div>
    </motion.div>
  );
}
