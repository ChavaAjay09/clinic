"use client";

import { useEffect, useState } from "react";
import { Building2, Stethoscope, Calendar, Clock, Users } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatsCard } from "@/components/dashboard/stats-card";
import { AppointmentsChart, RevenueChart, PatientGrowthChart } from "@/components/dashboard/charts";
import { LiveTokenBoard } from "@/components/dashboard/live-token-board";
import { Skeleton } from "@/components/ui/skeleton";
import { analyticsApi } from "@/services/api";
import type { AnalyticsOverview, ChartDataPoint } from "@/types";

export default function SuperAdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<AnalyticsOverview>({});
  const [appointmentsByDay, setAppointmentsByDay] = useState<ChartDataPoint[]>([]);
  const [revenueByDay, setRevenueByDay] = useState<ChartDataPoint[]>([]);
  const [patientGrowth, setPatientGrowth] = useState<ChartDataPoint[]>([]);

  useEffect(() => {
    analyticsApi
      .getSuperAdmin()
      .then((res) => {
        const a = res.data.analytics;
        setOverview(a.overview);
        setAppointmentsByDay(a.appointmentsByDay || []);
        setRevenueByDay(a.revenueByDay || []);
        setPatientGrowth(a.patientGrowth || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64 bg-white/10" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-32 bg-white/10" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Super Admin Dashboard"
        description="Platform-wide analytics · hospitals · live operations"
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <StatsCard title="Total Clinics" value={overview.totalClinics ?? 0} icon={Building2} delay={0} />
        <StatsCard title="Active Clinics" value={overview.activeClinics ?? 0} icon={Building2} gradient="from-teal-500 to-cyan-600" delay={1} />
        <StatsCard title="Pending Approval" value={overview.pendingClinics ?? 0} icon={Clock} gradient="from-amber-500 to-orange-600" delay={2} />
        <StatsCard title="Total Doctors" value={overview.totalDoctors ?? 0} icon={Stethoscope} gradient="from-blue-500 to-indigo-600" delay={3} />
        <StatsCard title="Total Patients" value={overview.totalPatients ?? 0} icon={Users} gradient="from-violet-500 to-purple-600" delay={4} />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2 grid gap-6 lg:grid-cols-2">
          <AppointmentsChart data={appointmentsByDay} delay={0.1} />
          <RevenueChart data={revenueByDay} delay={0.2} />
        </div>
        <LiveTokenBoard title="Live tokens · platform" compact pollMs={10000} />
      </div>

      <PatientGrowthChart data={patientGrowth} delay={0.3} />
    </div>
  );
}
