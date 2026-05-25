"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { Calendar } from "lucide-react";
import { appointmentApi } from "@/services/api";
import { APPOINTMENT_STATUS } from "@/lib/constants";
import type { Appointment } from "@/types";

export default function ClinicAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    appointmentApi
      .getAll({ date: new Date().toISOString().split("T")[0] })
      .then((res) => setAppointments(res.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageHeader title="Appointments" description="Today's clinic appointments" />
      {loading ? (
        <Skeleton className="h-64" />
      ) : appointments.length === 0 ? (
        <EmptyState icon={Calendar} title="No appointments today" />
      ) : (
        <div className="space-y-3">
          {appointments.map((a) => {
            const st = APPOINTMENT_STATUS[a.status];
            return (
              <Card key={a._id}>
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <span className="font-mono font-bold text-emerald-600">{a.token}</span>
                    <span className="mx-2 text-muted-foreground">#{a.queueNumber}</span>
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
