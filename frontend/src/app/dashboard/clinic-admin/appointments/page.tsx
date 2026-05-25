"use client";

import { useCallback, useEffect, useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { Calendar } from "lucide-react";
import { appointmentApi } from "@/services/api";
import { APPOINTMENT_STATUS } from "@/lib/constants";
import type { Appointment } from "@/types";

type FilterMode = "all" | "today";

const localDateString = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

export default function ClinicAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterMode>("all");

  const load = useCallback(async (mode: FilterMode) => {
    setLoading(true);
    try {
      const params: Record<string, string> = { limit: "100" };
      if (mode === "today") params.date = localDateString();
      const res = await appointmentApi.getAll(params);
      setAppointments(res.data.data || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(filter);
  }, [filter, load]);

  return (
    <div>
      <PageHeader
        title="Appointments"
        description={
          filter === "today"
            ? "Appointments scheduled for today"
            : "All clinic appointments (seed data spans the last 14 days)"
        }
      />
      <div className="flex gap-2 mb-4">
        <Button
          variant={filter === "all" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("all")}
        >
          All
        </Button>
        <Button
          variant={filter === "today" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("today")}
        >
          Today
        </Button>
      </div>
      {loading ? (
        <Skeleton className="h-64" />
      ) : appointments.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title={filter === "today" ? "No appointments today" : "No appointments found"}
          description={
            filter === "today"
              ? "Try “All” to see seeded appointments from other dates, or run npm run seed again."
              : undefined
          }
        />
      ) : (
        <div className="space-y-3">
          {appointments.map((a) => {
            const st = APPOINTMENT_STATUS[a.status];
            const dateStr = a.appointmentDate
              ? new Date(a.appointmentDate).toLocaleDateString()
              : "—";
            return (
              <Card key={a._id}>
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <span className="font-mono font-bold text-emerald-600">{a.token}</span>
                    <span className="mx-2 text-muted-foreground">#{a.queueNumber}</span>
                    <p className="text-xs text-muted-foreground">{dateStr}</p>
                    <p className="font-medium">{a.patientId?.name}</p>
                    <p className="text-sm text-muted-foreground">
                      Dr. {(a.doctorId as { userId?: { name: string } })?.userId?.name || "—"}
                    </p>
                  </div>
                  <Badge className={st?.color}>{st?.label}</Badge>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
