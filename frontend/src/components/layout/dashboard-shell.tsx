"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "./sidebar";
import { Navbar } from "./navbar";
import { useAuthStore } from "@/store/auth-store";
import { DashboardBackground } from "@/components/dashboard/dashboard-background";
import { PageTransition } from "@/components/shared/page-transition";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/login");
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated()) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-10 w-10 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      <DashboardBackground role={user?.role} />
      <Sidebar />
      <div className="pl-64 relative z-10">
        <Navbar />
        <main className="p-6 min-h-[calc(100vh-4rem)]">
          <PageTransition>{children}</PageTransition>
        </main>
      </div>
    </div>
  );
}
