"use client";

import { useEffect, useState } from "react";
import { Stethoscope, Users, Calendar, UserCheck } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatsCard } from "@/components/dashboard/stats-card";
import { AppointmentsChart, RevenueChart, PatientGrowthChart, DoctorStatsChart } from "@/components/dashboard/charts";
import { LiveTokenBoard } from "@/components/dashboard/live-token-board";
import { Skeleton } from "@/components/ui/skeleton";
import { analyticsApi } from "@/services/api";
import type { ChartDataPoint } from "@/types";

export default function ClinicAdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<Record<string, number>>({});
  const [appointmentsByDay, setAppointmentsByDay] = useState<ChartDataPoint[]>([]);
  const [revenueByDay, setRevenueByDay] = useState<ChartDataPoint[]>([]);
  const [patientGrowth, setPatientGrowth] = useState<ChartDataPoint[]>([]);
  const [doctorStats, setDoctorStats] = useState<{ doctorName: string; appointments: number; revenue: number }[]>([]);

  useEffect(() => {
    analyticsApi
      .getClinic()
      .then((res) => {
        const a = res.data.analytics;
        setOverview(a.overview || {});
        setAppointmentsByDay(a.appointmentsByDay || []);
        setRevenueByDay(a.revenueByDay || []);
        setPatientGrowth(a.patientGrowth || []);
        setDoctorStats(a.doctorStats || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton className="h-96 bg-white/10" />;

  return (
    <div className="space-y-8">
      <PageHeader title="Clinic Dashboard" description="Analytics · revenue · patient growth · live queue" />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard title="Doctors" value={overview.totalDoctors ?? 0} icon={Stethoscope} delay={0} />
        <StatsCard title="Staff" value={overview.totalStaff ?? 0} icon={Users} gradient="from-blue-500 to-indigo-600" delay={1} />
        <StatsCard title="Patients" value={overview.totalPatients ?? 0} icon={UserCheck} gradient="from-purple-500 to-pink-600" delay={2} />
        <StatsCard title="Today's Appointments" value={overview.todayAppointments ?? 0} icon={Calendar} gradient="from-amber-500 to-orange-600" delay={3} />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2 space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <AppointmentsChart data={appointmentsByDay} delay={0.1} />
            <RevenueChart data={revenueByDay} delay={0.15} />
          </div>
          <PatientGrowthChart data={patientGrowth} delay={0.2} />
        </div>
        <LiveTokenBoard title="Live clinic tokens" pollMs={8000} />
      </div>

      {doctorStats.length > 0 && <DoctorStatsChart data={doctorStats} delay={0.25} />}
    </div>
  );
}
