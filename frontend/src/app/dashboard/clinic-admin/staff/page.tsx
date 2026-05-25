"use client";

import { useEffect, useState } from "react";
import { Plus, Users } from "lucide-react";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/empty-state";
import { staffApi } from "@/services/api";
import { ROLE_LABELS } from "@/lib/constants";

interface StaffMember {
  _id: string;
  designation: string;
  department: string;
  userId: { name: string; mobile: string; role: string; isActive: boolean };
}

export default function StaffPage() {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [open, setOpen] = useState(false);
  const { register, handleSubmit, reset } = useForm();

  const fetchStaff = () => staffApi.getAll().then((res) => setStaff(res.data.staff || []));

  useEffect(() => {
    fetchStaff();
  }, []);

  const onSubmit = async (data: Record<string, string>) => {
    try {
      await staffApi.create({ ...data, role: "receptionist" });
      toast.success("Staff added");
      setOpen(false);
      reset();
      fetchStaff();
    } catch {
      toast.error("Failed to add staff");
    }
  };

  return (
    <div>
      <PageHeader
        title="Staff"
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-2" /> Add Staff</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add Staff Member</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div><Label>Name</Label><Input {...register("name", { required: true })} /></div>
                <div><Label>Mobile</Label><Input {...register("mobile", { required: true })} maxLength={10} /></div>
                <div><Label>Designation</Label><Input {...register("designation", { required: true })} /></div>
                <div><Label>Department</Label><Input {...register("department", { required: true })} /></div>
                <Button type="submit" className="w-full">Save</Button>
              </form>
            </DialogContent>
          </Dialog>
        }
      />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mt-6">
        {staff.map((s) => (
          <Card key={s._id}>
            <CardContent className="p-6">
              <h3 className="font-semibold">{s.userId?.name}</h3>
              <Badge className="mt-2">{ROLE_LABELS[s.userId?.role] || s.userId?.role}</Badge>
              <p className="text-sm text-muted-foreground mt-2">{s.designation} • {s.department}</p>
              <p className="text-xs text-muted-foreground mt-1">{s.userId?.mobile}</p>
            </CardContent>
          </Card>
        ))}
        {staff.length === 0 && (
          <div className="col-span-full">
            <EmptyState icon={Users} title="No staff members" />
          </div>
        )}
      </div>
    </div>
  );
}
