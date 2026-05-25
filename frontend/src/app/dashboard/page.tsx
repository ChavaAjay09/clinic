"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import { DASHBOARD_ROUTES } from "@/lib/constants";

export default function DashboardRedirect() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (user?.role) {
      router.replace(DASHBOARD_ROUTES[user.role] || "/login");
    } else {
      router.replace("/login");
    }
  }, [user, router]);

  return (
    <div className="flex h-64 items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
    </div>
  );
}
