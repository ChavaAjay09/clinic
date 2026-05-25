"use client";

import { useEffect, useState } from "react";
import { Search, Check, Pause, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { Building2 } from "lucide-react";
import { clinicApi } from "@/services/api";
import { CLINIC_STATUS } from "@/lib/constants";
import type { Clinic } from "@/types";

export default function ClinicsPage() {
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchClinics = async (q?: string) => {
    setLoading(true);
    try {
      const res = await clinicApi.getAll({ search: q || "", limit: "50" });
      setClinics(res.data.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClinics();
  }, []);

  const updateStatus = async (id: string, status: string) => {
    try {
      await clinicApi.updateStatus(id, status);
      toast.success(`Clinic ${status}`);
      fetchClinics(search);
    } catch {
      toast.error("Failed to update status");
    }
  };

  return (
    <div>
      <PageHeader title="Manage Clinics" description="Approve, hold, or reject clinic registrations" />
      <div className="mb-6 flex gap-2">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search clinics..."
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchClinics(search)}
          />
        </div>
        <Button onClick={() => fetchClinics(search)}>Search</Button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : clinics.length === 0 ? (
        <EmptyState icon={Building2} title="No clinics found" />
      ) : (
        <div className="space-y-4">
          {clinics.map((clinic) => {
            const statusInfo = CLINIC_STATUS[clinic.status];
            return (
              <Card key={clinic._id}>
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-lg">{clinic.name}</h3>
                        <Badge className={statusInfo?.color}>{statusInfo?.label}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {clinic.city}, {clinic.state} • {clinic.email}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Admin: {clinic.adminId?.name} ({clinic.adminId?.mobile})
                      </p>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {clinic.status !== "approved" && (
                        <Button size="sm" onClick={() => updateStatus(clinic._id, "approved")}>
                          <Check className="h-4 w-4 mr-1" /> Approve
                        </Button>
                      )}
                      {clinic.status !== "on_hold" && (
                        <Button size="sm" variant="outline" onClick={() => updateStatus(clinic._id, "on_hold")}>
                          <Pause className="h-4 w-4 mr-1" /> Hold
                        </Button>
                      )}
                      {clinic.status !== "rejected" && (
                        <Button size="sm" variant="destructive" onClick={() => updateStatus(clinic._id, "rejected")}>
                          <X className="h-4 w-4 mr-1" /> Reject
                        </Button>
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
