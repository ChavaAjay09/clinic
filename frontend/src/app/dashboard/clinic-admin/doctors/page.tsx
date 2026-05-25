"use client";

import { useEffect, useState } from "react";
import { Plus, Stethoscope } from "lucide-react";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { doctorApi } from "@/services/api";
import { formatCurrency } from "@/lib/utils";
import type { Doctor } from "@/types";

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const { register, handleSubmit, reset } = useForm();

  const fetchDoctors = () => {
    doctorApi.getAll().then((res) => setDoctors(res.data.data || [])).finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const onSubmit = async (data: Record<string, string>) => {
    const formData = new FormData();
    Object.entries(data).forEach(([k, v]) => v && formData.append(k, v));
    try {
      await doctorApi.create(formData);
      toast.success("Doctor added");
      setOpen(false);
      reset();
      fetchDoctors();
    } catch {
      toast.error("Failed to add doctor");
    }
  };

  return (
    <div>
      <PageHeader
        title="Doctors"
        description="Manage clinic doctors"
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" /> Add Doctor</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add Doctor</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>Name</Label><Input {...register("name", { required: true })} /></div>
                  <div><Label>Mobile</Label><Input {...register("mobile", { required: true })} maxLength={10} /></div>
                  <div><Label>Specialization</Label><Input {...register("specialization", { required: true })} /></div>
                  <div><Label>Qualification</Label><Input {...register("qualification", { required: true })} /></div>
                  <div><Label>Experience (years)</Label><Input type="number" {...register("experience")} /></div>
                  <div><Label>Consultation Fee</Label><Input type="number" {...register("consultationFee")} /></div>
                </div>
                <Button type="submit" className="w-full">Save Doctor</Button>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">{[1, 2].map((i) => <Skeleton key={i} className="h-32" />)}</div>
      ) : doctors.length === 0 ? (
        <EmptyState icon={Stethoscope} title="No doctors yet" description="Add your first doctor" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {doctors.map((d) => (
            <Card key={d._id}>
              <CardContent className="p-6">
                <h3 className="font-semibold">{d.userId?.name}</h3>
                <p className="text-sm text-emerald-600">{d.specialization}</p>
                <p className="text-sm text-muted-foreground mt-2">{d.qualification}</p>
                <p className="text-sm mt-2">{d.experience} yrs • {formatCurrency(d.consultationFee)}</p>
                <p className="text-xs text-muted-foreground mt-1">{d.userId?.mobile}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
