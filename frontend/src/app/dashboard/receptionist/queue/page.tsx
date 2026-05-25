"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Activity } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { appointmentApi } from "@/services/api";
import { APPOINTMENT_STATUS } from "@/lib/constants";
import type { Appointment } from "@/types";

export default function TokenQueuePage() {
  const [queue, setQueue] = useState<Appointment[]>([]);

  const fetchQueue = () => {
    appointmentApi.getQueue().then((res) => setQueue(res.data.queue || []));
  };

  useEffect(() => {
    fetchQueue();
    const interval = setInterval(fetchQueue, 30000);
    return () => clearInterval(interval);
  }, []);

  const callNext = async (id: string) => {
    try {
      await appointmentApi.updateStatus(id, { status: "in_progress" });
      toast.success("Patient called");
      fetchQueue();
    } catch {
      toast.error("Failed");
    }
  };

  return (
    <div>
      <PageHeader title="Token Queue" description="Real-time patient queue management" />
      {queue.length === 0 ? (
        <EmptyState icon={Activity} title="Queue is empty" description="No patients waiting" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {queue.map((a, i) => {
            const st = APPOINTMENT_STATUS[a.status];
            return (
              <Card key={a._id} className={i === 0 ? "ring-2 ring-emerald-500 shadow-lg" : ""}>
                <CardContent className="p-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-3xl font-bold font-mono text-emerald-600">{a.token}</p>
                      <p className="text-sm text-muted-foreground">Queue #{a.queueNumber}</p>
                      <h3 className="text-xl font-semibold mt-3">{a.patientId?.name}</h3>
                      <p className="text-sm text-muted-foreground">{a.patientId?.mobile}</p>
                      <p className="text-sm mt-2">
                        Dr. {(a.doctorId as { userId?: { name: string } })?.userId?.name}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      {i === 0 && <Badge className="bg-emerald-500 text-white">NOW SERVING</Badge>}
                      <Badge className={st?.color}>{st?.label}</Badge>
                      {a.status === "in_queue" && (
                        <Button size="sm" onClick={() => callNext(a._id)}>Call Patient</Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
