"use client";

import { useEffect, useState } from "react";
import { Users, Calendar, Clock } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatsCard } from "@/components/dashboard/stats-card";
import { LiveTokenBoard } from "@/components/dashboard/live-token-board";
import { AppointmentsChart } from "@/components/dashboard/charts";
import { analyticsApi } from "@/services/api";
import type { ChartDataPoint } from "@/types";

export default function ReceptionistDashboard() {
  const [overview, setOverview] = useState<Record<string, number>>({});
  const [appointmentsByDay, setAppointmentsByDay] = useState<ChartDataPoint[]>([]);

  useEffect(() => {
    analyticsApi.getClinic().then((res) => {
      const a = res.data.analytics;
      setOverview(a?.overview || {});
      setAppointmentsByDay(a?.appointmentsByDay || []);
    });
  }, []);

  return (
    <div className="space-y-8">
      <PageHeader title="Reception Dashboard" description="Register patients · book slots · live token queue" />

      <div className="grid gap-4 md:grid-cols-3">
        <StatsCard title="Today's Appointments" value={overview.todayAppointments ?? 0} icon={Calendar} delay={0} />
        <StatsCard title="In Queue" value={overview.inQueueToday ?? 0} icon={Clock} gradient="from-amber-500 to-orange-600" delay={1} />
        <StatsCard title="Completed" value={overview.completedToday ?? 0} icon={Users} gradient="from-emerald-500 to-teal-600" delay={2} />
      </div>

      <div className="grid gap-6 xl:grid-cols-5">
        <div className="xl:col-span-3">
          <LiveTokenBoard title="Live Token Queue" pollMs={6000} />
        </div>
        <div className="xl:col-span-2">
          <AppointmentsChart data={appointmentsByDay} delay={0.1} />
        </div>
      </div>
    </div>
  );
}
