"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Stethoscope, ArrowRight, Shield, Calendar, BarChart3, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatedBackground } from "@/components/shared/animated-background";
import { StaggerList, StaggerItem } from "@/components/shared/page-transition";

const features = [
  { icon: Calendar, title: "Smart Scheduling", desc: "Token-based appointment queue management" },
  { icon: Users, title: "Multi-Role Access", desc: "Super Admin, Clinic Admin, Doctor & Receptionist" },
  { icon: BarChart3, title: "Analytics", desc: "Real-time charts and clinic insights" },
  { icon: Shield, title: "Firebase OTP", desc: "Secure phone authentication via Firebase" },
];

export default function HomePage() {
  return (
    <div className="relative min-h-screen">
      <AnimatedBackground variant="landing" />

      <nav className="relative z-10 flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
        <motion.div
          className="flex items-center gap-2"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <motion.div
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg"
            animate={{ boxShadow: ["0 0 20px rgba(16,185,129,0.3)", "0 0 40px rgba(20,184,166,0.4)", "0 0 20px rgba(16,185,129,0.3)"] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <Stethoscope className="h-5 w-5 text-white" />
          </motion.div>
          <span className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
            ClinicX AI
          </span>
        </motion.div>
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <Link href="/login">
            <Button>
              Sign In <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </motion.div>
      </nav>

      <section className="relative z-10 max-w-7xl mx-auto px-6 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <motion.span
            className="inline-block rounded-full bg-emerald-500/10 px-4 py-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400 mb-6 border border-emerald-500/20"
            animate={{ scale: [1, 1.02, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            Modern Healthcare SaaS
          </motion.span>
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight max-w-4xl mx-auto">
            Manage Your Clinic with{" "}
            <motion.span
              className="bg-gradient-to-r from-emerald-600 via-teal-500 to-cyan-500 bg-clip-text text-transparent inline-block"
              animate={{ backgroundPosition: ["0%", "100%", "0%"] }}
              transition={{ duration: 5, repeat: Infinity }}
            >
              Intelligence
            </motion.span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto">
            Complete clinic management with Firebase authentication, live analytics, and beautiful dashboards.
          </p>
          <motion.div className="mt-10 flex gap-4 justify-center" whileHover={{ scale: 1.02 }}>
            <Link href="/login">
              <Button size="lg" className="text-base px-8 shadow-lg shadow-emerald-500/25">
                Get Started <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </motion.div>
        </motion.div>
      </section>

      <StaggerList className="relative z-10 max-w-7xl mx-auto px-6 py-16 grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {features.map((f) => (
          <StaggerItem key={f.title}>
            <motion.div
              whileHover={{ y: -8, scale: 1.02 }}
              className="rounded-2xl border border-border/60 bg-card/80 backdrop-blur-md p-6 shadow-sm hover:shadow-xl transition-shadow h-full"
            >
              <motion.div
                className="rounded-lg bg-gradient-to-br from-emerald-500/10 to-teal-500/10 p-3 w-fit mb-4"
                whileHover={{ rotate: 10 }}
              >
                <f.icon className="h-6 w-6 text-emerald-600" />
              </motion.div>
              <h3 className="font-semibold text-lg">{f.title}</h3>
              <p className="text-sm text-muted-foreground mt-2">{f.desc}</p>
            </motion.div>
          </StaggerItem>
        ))}
      </StaggerList>

      <footer className="relative z-10 text-center py-8 text-sm text-muted-foreground border-t border-border/50">
        © 2024 ClinicX AI · Firebase Auth · MongoDB Analytics
      </footer>
    </div>
  );
}
