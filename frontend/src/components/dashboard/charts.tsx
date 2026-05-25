"use client";

import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
} from "recharts";
import { GlassChartCard } from "./glass-chart-card";
import type { ChartDataPoint } from "@/types";
import { formatCurrency } from "@/lib/utils";

const formatDay = (v: string) => {
  const d = new Date(v);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { name: string; value: number; color: string }[];
  label?: string;
}) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-emerald-500/20 bg-slate-900/95 px-3 py-2 shadow-xl text-white text-sm">
      <p className="font-medium mb-1">{label ? formatDay(String(label)) : ""}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: {typeof p.value === "number" && p.name.includes("Revenue") ? formatCurrency(p.value) : p.value}
        </p>
      ))}
    </div>
  );
};

export function AppointmentsChart({ data, delay = 0 }: { data: ChartDataPoint[]; delay?: number }) {
  const chartData = data.map((d) => ({
    ...d,
    dateLabel: formatDay(d.date),
    appointments: d.appointments ?? 0,
  }));

  return (
    <GlassChartCard title="Daily Appointments" subtitle="Last 14 days · live from MongoDB" delay={delay}>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="apptGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity={0.5} />
              <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
          <XAxis dataKey="dateLabel" tick={{ fontSize: 11, fill: "#64748b" }} />
          <YAxis tick={{ fontSize: 11, fill: "#64748b" }} allowDecimals={false} />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="appointments"
            name="Appointments"
            stroke="#10b981"
            strokeWidth={3}
            fill="url(#apptGrad)"
            animationDuration={1200}
          />
        </AreaChart>
      </ResponsiveContainer>
    </GlassChartCard>
  );
}

export function RevenueChart({ data, delay = 0 }: { data: ChartDataPoint[]; delay?: number }) {
  const chartData = data.map((d) => ({
    ...d,
    dateLabel: formatDay(d.date),
    revenue: d.revenue ?? 0,
  }));

  return (
    <GlassChartCard title="Revenue Analytics" subtitle="Consultation fees · ₹" delay={delay}>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <defs>
            <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#14b8a6" stopOpacity={1} />
              <stop offset="100%" stopColor="#0d9488" stopOpacity={0.6} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
          <XAxis dataKey="dateLabel" tick={{ fontSize: 11, fill: "#64748b" }} />
          <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
          <Tooltip
            content={({ active, payload, label }) =>
              active && payload?.[0] ? (
                <div className="rounded-lg bg-slate-900 text-white px-3 py-2 text-sm shadow-xl">
                  <p>{formatDay(String(label))}</p>
                  <p className="text-teal-300 font-semibold">{formatCurrency(Number(payload[0].value))}</p>
                </div>
              ) : null
            }
          />
          <Bar dataKey="revenue" name="Revenue" fill="url(#revGrad)" radius={[8, 8, 0, 0]} animationDuration={1200} />
        </BarChart>
      </ResponsiveContainer>
    </GlassChartCard>
  );
}

export function PatientGrowthChart({ data, delay = 0 }: { data: ChartDataPoint[]; delay?: number }) {
  const chartData = data.map((d) => ({
    ...d,
    dateLabel: formatDay(d.date),
    patients: d.patients ?? 0,
    newPatients: (d as ChartDataPoint & { newPatients?: number }).newPatients ?? 0,
  }));

  return (
    <GlassChartCard
      title="Patient Growth"
      subtitle="Cumulative registrations · trending up"
      delay={delay}
      className="col-span-full"
    >
      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={chartData}>
          <defs>
            <linearGradient id="patientGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
          <XAxis dataKey="dateLabel" tick={{ fontSize: 11, fill: "#64748b" }} />
          <YAxis tick={{ fontSize: 11, fill: "#64748b" }} allowDecimals={false} />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Line
            type="monotone"
            dataKey="patients"
            name="Total patients"
            stroke="url(#patientGrad)"
            strokeWidth={3}
            dot={{ fill: "#10b981", strokeWidth: 2, r: 4 }}
            activeDot={{ r: 7 }}
            animationDuration={1500}
          />
          <Line
            type="monotone"
            dataKey="newPatients"
            name="New today"
            stroke="#a78bfa"
            strokeWidth={2}
            strokeDasharray="6 4"
            dot={false}
            animationDuration={1500}
          />
        </LineChart>
      </ResponsiveContainer>
    </GlassChartCard>
  );
}

export function DoctorStatsChart({
  data,
  delay = 0,
}: {
  data: { doctorName: string; appointments: number; revenue: number }[];
  delay?: number;
}) {
  return (
    <GlassChartCard title="Doctor Performance" subtitle="Completed appointments" delay={delay}>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} layout="vertical" margin={{ left: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
          <XAxis type="number" tick={{ fontSize: 11 }} />
          <YAxis dataKey="doctorName" type="category" width={110} tick={{ fontSize: 11 }} />
          <Tooltip />
          <Bar dataKey="appointments" fill="#10b981" radius={[0, 6, 6, 0]} animationDuration={1000} />
        </BarChart>
      </ResponsiveContainer>
    </GlassChartCard>
  );
}
