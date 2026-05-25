"use client";

import { useEffect, useState } from "react";
import { Plus, GitBranch } from "lucide-react";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { branchApi } from "@/services/api";

interface Branch {
  _id: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  isActive: boolean;
}

export default function BranchesPage() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [open, setOpen] = useState(false);
  const { register, handleSubmit, reset } = useForm();

  const fetchBranches = () => branchApi.getAll().then((res) => setBranches(res.data.branches || []));

  useEffect(() => {
    fetchBranches();
  }, []);

  const onSubmit = async (data: Record<string, string>) => {
    try {
      await branchApi.create(data);
      toast.success("Branch created");
      setOpen(false);
      reset();
      fetchBranches();
    } catch {
      toast.error("Failed to create branch");
    }
  };

  return (
    <div>
      <PageHeader
        title="Branches"
        description="Manage clinic branches"
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-2" /> Add Branch</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>New Branch</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div><Label>Name</Label><Input {...register("name", { required: true })} /></div>
                <div><Label>Address</Label><Input {...register("address", { required: true })} /></div>
                <div><Label>City</Label><Input {...register("city", { required: true })} /></div>
                <div><Label>Phone</Label><Input {...register("phone", { required: true })} /></div>
                <Button type="submit" className="w-full">Create Branch</Button>
              </form>
            </DialogContent>
          </Dialog>
        }
      />
      {branches.length === 0 ? (
        <EmptyState icon={GitBranch} title="No branches" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {branches.map((b) => (
            <Card key={b._id}>
              <CardContent className="p-6">
                <h3 className="font-semibold">{b.name}</h3>
                <p className="text-sm text-muted-foreground mt-1">{b.address}, {b.city}</p>
                <p className="text-sm mt-2">{b.phone}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
