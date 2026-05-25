"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { useForm, useFieldArray } from "react-hook-form";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { prescriptionApi, appointmentApi } from "@/services/api";
import type { Appointment } from "@/types";

export default function PrescriptionsPage() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [open, setOpen] = useState(false);
  const [appointmentId, setAppointmentId] = useState("");
  const { register, handleSubmit, control } = useForm({
    defaultValues: { diagnosis: "", instructions: "", medicines: [{ name: "", dosage: "", frequency: "", duration: "" }] },
  });
  const { fields, append } = useFieldArray({ control, name: "medicines" });

  useEffect(() => {
    prescriptionApi.getAll().then((res) => setPrescriptions(res.data.prescriptions || []));
    appointmentApi.getToday().then((res) => {
      setAppointments(
        (res.data.appointments || []).filter((a: Appointment) => a.status !== "cancelled")
      );
    });
  }, []);

  const onSubmit = async (data: {
    diagnosis: string;
    instructions?: string;
    medicines: { name: string; dosage: string; frequency: string; duration: string }[];
  }) => {
    if (!appointmentId) {
      toast.error("Select an appointment");
      return;
    }
    const formData = new FormData();
    formData.append("appointmentId", appointmentId);
    formData.append("diagnosis", data.diagnosis);
    if (data.instructions) formData.append("instructions", data.instructions);
    formData.append("medicines", JSON.stringify(data.medicines.filter((m) => m.name)));
    try {
      await prescriptionApi.create(formData);
      toast.success("Prescription created");
      setOpen(false);
      prescriptionApi.getAll().then((res) => setPrescriptions(res.data.prescriptions || []));
    } catch {
      toast.error("Failed to create prescription");
    }
  };

  return (
    <div>
      <PageHeader
        title="Prescriptions"
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-2" /> New Prescription</Button></DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>Write Prescription</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <Label>Appointment</Label>
                  <Select value={appointmentId} onValueChange={setAppointmentId}>
                    <SelectTrigger><SelectValue placeholder="Select appointment" /></SelectTrigger>
                    <SelectContent>
                      {appointments.map((a) => (
                        <SelectItem key={a._id} value={a._id}>
                          {a.token} - {a.patientId?.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div><Label>Diagnosis</Label><Textarea {...register("diagnosis", { required: true })} /></div>
                {fields.map((field, i) => (
                  <div key={field.id} className="grid grid-cols-2 gap-2 border p-3 rounded-lg">
                    <Input placeholder="Medicine" {...register(`medicines.${i}.name`)} />
                    <Input placeholder="Dosage" {...register(`medicines.${i}.dosage`)} />
                    <Input placeholder="Frequency" {...register(`medicines.${i}.frequency`)} />
                    <Input placeholder="Duration" {...register(`medicines.${i}.duration`)} />
                  </div>
                ))}
                <Button type="button" variant="outline" onClick={() => append({ name: "", dosage: "", frequency: "", duration: "" })}>
                  Add Medicine
                </Button>
                <div><Label>Instructions</Label><Textarea {...register("instructions")} /></div>
                <Button type="submit" className="w-full">Save Prescription</Button>
              </form>
            </DialogContent>
          </Dialog>
        }
      />
      <div className="space-y-4 mt-6">
        {prescriptions.map((p: { _id: string; diagnosis: string; patientId?: { name: string }; createdAt: string }) => (
          <Card key={p._id}>
            <CardContent className="p-4">
              <h3 className="font-semibold">{p.patientId?.name}</h3>
              <p className="text-sm text-muted-foreground">{p.diagnosis}</p>
              <p className="text-xs text-muted-foreground mt-1">{new Date(p.createdAt).toLocaleString()}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
