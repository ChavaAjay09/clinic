"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { appointmentApi, patientApi, doctorApi } from "@/services/api";
import { APPOINTMENT_STATUS } from "@/lib/constants";
import type { Patient, Doctor, Appointment } from "@/types";

export default function ReceptionistAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [open, setOpen] = useState(false);
  const [patientId, setPatientId] = useState("");
  const [doctorId, setDoctorId] = useState("");

  const fetchData = () => {
    appointmentApi.getAll({ date: new Date().toISOString().split("T")[0] }).then((res) => setAppointments(res.data.data || []));
    patientApi.getAll({ limit: "100" }).then((res) => setPatients(res.data.data || []));
    doctorApi.getAll().then((res) => setDoctors(res.data.data || []));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const createAppointment = async () => {
    if (!patientId || !doctorId) {
      toast.error("Select patient and doctor");
      return;
    }
    try {
      await appointmentApi.create({ patientId, doctorId });
      toast.success("Appointment created with token");
      setOpen(false);
      fetchData();
    } catch {
      toast.error("Failed to create appointment");
    }
  };

  const cancelAppointment = async (id: string) => {
    try {
      await appointmentApi.updateStatus(id, { status: "cancelled" });
      toast.success("Appointment cancelled");
      fetchData();
    } catch {
      toast.error("Failed to cancel");
    }
  };

  return (
    <div>
      <PageHeader
        title="Appointments"
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-2" /> Book Appointment</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Create Appointment</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Patient</Label>
                  <Select value={patientId} onValueChange={setPatientId}>
                    <SelectTrigger><SelectValue placeholder="Select patient" /></SelectTrigger>
                    <SelectContent>
                      {patients.map((p) => (
                        <SelectItem key={p._id} value={p._id}>{p.name} - {p.mobile}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Doctor</Label>
                  <Select value={doctorId} onValueChange={setDoctorId}>
                    <SelectTrigger><SelectValue placeholder="Select doctor" /></SelectTrigger>
                    <SelectContent>
                      {doctors.map((d) => (
                        <SelectItem key={d._id} value={d._id}>
                          {d.userId?.name} - {d.specialization}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button className="w-full" onClick={createAppointment}>Create & Generate Token</Button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />
      <div className="space-y-3 mt-6">
        {appointments.map((a) => {
          const st = APPOINTMENT_STATUS[a.status];
          return (
            <Card key={a._id}>
              <CardContent className="p-4 flex justify-between items-center">
                <div>
                  <span className="font-mono font-bold text-emerald-600">{a.token}</span>
                  <span className="ml-2 text-muted-foreground">#{a.queueNumber}</span>
                  <p className="font-medium mt-1">{a.patientId?.name}</p>
                  <p className="text-sm text-muted-foreground">
                    Dr. {(a.doctorId as Doctor)?.userId?.name}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={st?.color}>{st?.label}</Badge>
                  {a.status === "in_queue" && (
                    <Button size="sm" variant="destructive" onClick={() => cancelAppointment(a._id)}>
                      Cancel
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
