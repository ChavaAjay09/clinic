"use client";

import { Moon, Sun, LogOut, Bell } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth-store";
import { ROLE_LABELS } from "@/lib/constants";
import { useRouter } from "next/navigation";

export function Navbar() {
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-slate-900/60 backdrop-blur-xl px-6">
      <div />
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="relative text-white hover:text-white hover:bg-white/10">
          <Bell className="h-4 w-4 text-white" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="relative text-white hover:text-white hover:bg-white/10"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          <Sun className="h-4 w-4 text-white rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-4 w-4 text-white rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        </Button>
        <div className="hidden sm:block text-right mr-2">
          <p className="text-sm font-medium text-white">{user?.name}</p>
          <p className="text-xs text-slate-400">
            {user?.role ? ROLE_LABELS[user.role] : ""}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="text-white hover:text-white hover:bg-white/10"
          onClick={handleLogout}
          title="Logout"
        >
          <LogOut className="h-4 w-4 text-white" />
        </Button>
      </div>
    </header>
  );
}
