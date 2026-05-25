"use client";

import { useEffect, useState } from "react";
import { Plus, Search, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { patientApi } from "@/services/api";
import type { Patient } from "@/types";

const schema = z.object({
  name: z.string().min(2),
  mobile: z.string().regex(/^[6-9]\d{9}$/),
  age: z.coerce.number().min(0).max(150),
  gender: z.enum(["male", "female", "other"]),
  email: z.string().email().optional().or(z.literal("")),
  address: z.string().optional(),
  bloodGroup: z.string().optional(),
});

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [gender, setGender] = useState("male");
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  });

  const fetchPatients = (q?: string) => {
    patientApi.getAll({ search: q || "" }).then((res) => setPatients(res.data.data || []));
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const onSubmit = async (data: z.infer<typeof schema>) => {
    try {
      await patientApi.create({ ...data, gender });
      toast.success("Patient registered");
      setOpen(false);
      reset();
      fetchPatients();
    } catch {
      toast.error("Registration failed");
    }
  };

  return (
    <div>
      <PageHeader
        title="Patients"
        description="Register and search patients"
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" /> Register Patient</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Register New Patient</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div><Label>Name</Label><Input {...register("name")} /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>Mobile</Label><Input {...register("mobile")} maxLength={10} /></div>
                  <div><Label>Age</Label><Input type="number" {...register("age")} /></div>
                </div>
                <div>
                  <Label>Gender</Label>
                  <Select value={gender} onValueChange={setGender}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div><Label>Address</Label><Input {...register("address")} /></div>
                <div><Label>Blood Group</Label><Input {...register("bloodGroup")} /></div>
                <Button type="submit" className="w-full">Register</Button>
              </form>
            </DialogContent>
          </Dialog>
        }
      />
      <div className="mb-6 flex gap-2">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or mobile..."
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchPatients(search)}
          />
        </div>
        <Button onClick={() => fetchPatients(search)}>Search</Button>
      </div>
      {patients.length === 0 ? (
        <EmptyState icon={UserPlus} title="No patients found" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {patients.map((p) => (
            <Card key={p._id}>
              <CardContent className="p-4">
                <h3 className="font-semibold">{p.name}</h3>
                <p className="text-sm text-muted-foreground">{p.mobile}</p>
                <p className="text-sm mt-1">{p.age}y • {p.gender} {p.bloodGroup && `• ${p.bloodGroup}`}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
