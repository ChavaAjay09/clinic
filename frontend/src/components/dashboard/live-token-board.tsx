"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, Radio } from "lucide-react";
import { appointmentApi } from "@/services/api";
import { APPOINTMENT_STATUS } from "@/lib/constants";
import type { Appointment } from "@/types";
import { cn } from "@/lib/utils";

export function LiveTokenBoard({
  title = "Live Token Queue",
  limit = 6,
  pollMs = 8000,
  compact = false,
}: {
  title?: string;
  limit?: number;
  pollMs?: number;
  compact?: boolean;
}) {
  const [queue, setQueue] = useState<Appointment[]>([]);
  const [pulse, setPulse] = useState(false);

  const fetchQueue = () => {
    appointmentApi
      .getQueue()
      .then((res) => {
        setQueue(res.data.queue || []);
        setPulse(true);
        setTimeout(() => setPulse(false), 600);
      })
      .catch(() => setQueue([]));
  };

  useEffect(() => {
    fetchQueue();
    const id = setInterval(fetchQueue, pollMs);
    return () => clearInterval(id);
  }, [pollMs]);

  const serving = queue[0];
  const waiting = queue.slice(1, limit);

  return (
    <div
      className={cn(
        "rounded-2xl border border-white/10 bg-white/10 dark:bg-black/30 backdrop-blur-xl shadow-2xl overflow-hidden",
        compact ? "p-4" : "p-6"
      )}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <motion.span
            animate={{ scale: pulse ? [1, 1.3, 1] : 1 }}
            className="relative flex h-3 w-3"
          >
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500" />
          </motion.span>
          <h2 className="text-lg font-semibold text-white">{title}</h2>
        </div>
        <div className="flex items-center gap-1 text-xs text-emerald-300/90 font-medium">
          <Radio className="h-3.5 w-3.5" />
          LIVE
        </div>
      </div>

      <AnimatePresence mode="wait">
        {serving ? (
          <motion.div
            key={serving._id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="mb-4 rounded-xl bg-gradient-to-r from-emerald-600/90 to-teal-600/90 p-5 text-white shadow-lg shadow-emerald-900/40 border border-emerald-400/30"
          >
            <p className="text-xs uppercase tracking-widest opacity-90 mb-1">Now serving</p>
            <p className="text-4xl font-black font-mono tracking-tight">{serving.token}</p>
            <p className="text-lg font-semibold mt-2">{serving.patientId?.name}</p>
            <p className="text-sm opacity-80">
              Queue #{serving.queueNumber} · Dr.{" "}
              {(serving.doctorId as { userId?: { name?: string } })?.userId?.name || "—"}
            </p>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-4 rounded-xl border border-dashed border-white/20 p-8 text-center text-white/60"
          >
            <Activity className="h-8 w-8 mx-auto mb-2 opacity-50" />
            No active token right now
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-2">
        <p className="text-xs font-medium text-white/50 uppercase tracking-wide mb-2">Up next</p>
        <AnimatePresence>
          {waiting.length === 0 ? (
            <p className="text-sm text-white/50 text-center py-4">Waiting room is clear</p>
          ) : (
            waiting.map((a, i) => {
              const st = APPOINTMENT_STATUS[a.status];
              return (
                <motion.div
                  key={a._id}
                  layout
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 12 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center justify-between rounded-lg bg-white/5 border border-white/10 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-emerald-400">{a.token}</span>
                    <span className="text-white/90 text-sm">{a.patientId?.name}</span>
                  </div>
                  <span className={cn("text-xs px-2 py-0.5 rounded-full", st?.color)}>{st?.label}</span>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
