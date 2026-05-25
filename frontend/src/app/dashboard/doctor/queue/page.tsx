"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { appointmentApi } from "@/services/api";
import { APPOINTMENT_STATUS } from "@/lib/constants";
import type { Appointment } from "@/types";

export default function DoctorQueuePage() {
  const [queue, setQueue] = useState<Appointment[]>([]);

  const fetchQueue = () => {
    appointmentApi.getToday().then((res) => {
      const active = (res.data.appointments || []).filter(
        (a: Appointment) => a.status === "in_queue" || a.status === "in_progress"
      );
      setQueue(active);
    });
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  const updateStatus = async (id: string, status: string) => {
    try {
      await appointmentApi.updateStatus(id, { status });
      toast.success("Updated");
      fetchQueue();
    } catch {
      toast.error("Failed");
    }
  };

  return (
    <div>
      <PageHeader title="Patient Queue" description="Manage your active patient queue" />
      <div className="space-y-3">
        {queue.map((a, i) => {
          const st = APPOINTMENT_STATUS[a.status];
          return (
            <Card key={a._id} className={i === 0 ? "ring-2 ring-emerald-500/50" : ""}>
              <CardContent className="p-6 flex justify-between items-center">
                <div>
                  <p className="text-2xl font-bold font-mono text-emerald-600">{a.token}</p>
                  <h3 className="text-lg font-semibold mt-2">{a.patientId?.name}</h3>
                  <p className="text-sm text-muted-foreground">{a.patientId?.mobile}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <Badge className={st?.color}>{st?.label}</Badge>
                  {a.status === "in_queue" && (
                    <Button onClick={() => updateStatus(a._id, "in_progress")}>Call Patient</Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
        {queue.length === 0 && (
          <p className="text-center text-muted-foreground py-16">Queue is empty</p>
        )}
      </div>
    </div>
  );
}
