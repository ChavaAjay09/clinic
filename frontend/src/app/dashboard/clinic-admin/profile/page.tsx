"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { clinicApi } from "@/services/api";
import type { Clinic } from "@/types";

export default function ClinicProfilePage() {
  const [clinic, setClinic] = useState<Clinic | null>(null);
  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    clinicApi.getMy().then((res) => {
      setClinic(res.data.clinic);
      reset(res.data.clinic);
    });
  }, [reset]);

  const onSubmit = async (data: Record<string, string>) => {
    try {
      await clinicApi.updateProfile(data);
      toast.success("Profile updated");
    } catch {
      toast.error("Update failed");
    }
  };

  if (!clinic) return null;

  return (
    <div>
      <PageHeader title="Clinic Profile" description="Manage your clinic information" />
      <Card className="max-w-2xl">
        <CardContent className="p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div><Label>Clinic Name</Label><Input {...register("name")} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Email</Label><Input {...register("email")} /></div>
              <div><Label>Phone</Label><Input {...register("phone")} /></div>
            </div>
            <div><Label>Address</Label><Input {...register("address")} /></div>
            <div className="grid grid-cols-3 gap-4">
              <div><Label>City</Label><Input {...register("city")} /></div>
              <div><Label>State</Label><Input {...register("state")} /></div>
              <div><Label>Pincode</Label><Input {...register("pincode")} /></div>
            </div>
            <div><Label>Description</Label><Input {...register("description")} /></div>
            <Button type="submit">Save Changes</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
