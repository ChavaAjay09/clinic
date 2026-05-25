"use client";

import { useEffect, useState } from "react";
import { Calendar, Clock, CheckCircle } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatsCard } from "@/components/dashboard/stats-card";
import { LiveTokenBoard } from "@/components/dashboard/live-token-board";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { appointmentApi } from "@/services/api";
import { APPOINTMENT_STATUS } from "@/lib/constants";
import type { Appointment } from "@/types";

export default function DoctorDashboard() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  const fetchToday = () => {
    appointmentApi.getToday().then((res) => setAppointments(res.data.appointments || []));
  };

  useEffect(() => {
    fetchToday();
    const id = setInterval(fetchToday, 12000);
    return () => clearInterval(id);
  }, []);

  const updateStatus = async (id: string, status: string) => {
    try {
      await appointmentApi.updateStatus(id, { status });
      toast.success("Status updated");
      fetchToday();
    } catch {
      toast.error("Failed to update");
    }
  };

  const inQueue = appointments.filter((a) => a.status === "in_queue").length;
  const inProgress = appointments.filter((a) => a.status === "in_progress").length;
  const completed = appointments.filter((a) => a.status === "completed").length;

  return (
    <div className="space-y-8">
      <PageHeader title="Doctor Dashboard" description="Today's schedule · live queue · patient care" />

      <div className="grid gap-4 md:grid-cols-3">
        <StatsCard title="In Queue" value={inQueue} icon={Clock} delay={0} />
        <StatsCard title="In Progress" value={inProgress} icon={Calendar} gradient="from-blue-500 to-indigo-600" delay={1} />
        <StatsCard title="Completed" value={completed} icon={CheckCircle} gradient="from-emerald-500 to-teal-600" delay={2} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <LiveTokenBoard title="My live patient queue" pollMs={8000} />

        <div className="rounded-2xl border border-white/20 bg-white/10 backdrop-blur-xl p-6 space-y-3">
          <h2 className="text-lg font-semibold text-white mb-4">Today&apos;s appointments</h2>
          {appointments.map((a, i) => {
            const st = APPOINTMENT_STATUS[a.status];
            return (
              <motion.div
                key={a._id}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="border-white/20 bg-white/60 dark:bg-slate-900/50 backdrop-blur-md">
                  <div className="p-4 flex items-center justify-between flex-wrap gap-4">
                    <div>
                      <span className="font-mono font-bold text-emerald-600">{a.token}</span>
                      <span className="ml-2 text-muted-foreground text-sm">#{a.queueNumber}</span>
                      <h3 className="font-semibold mt-1">{a.patientId?.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {a.patientId?.age}y · {a.patientId?.gender} · {a.symptoms || "—"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={st?.color}>{st?.label}</Badge>
                      {a.status === "in_queue" && (
                        <Button size="sm" onClick={() => updateStatus(a._id, "in_progress")}>Start</Button>
                      )}
                      {a.status === "in_progress" && (
                        <Button size="sm" onClick={() => updateStatus(a._id, "completed")}>Complete</Button>
                      )}
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
          {appointments.length === 0 && (
            <p className="text-center text-slate-400 py-12">No appointments for today</p>
          )}
        </div>
      </div>
    </div>
  );
}
