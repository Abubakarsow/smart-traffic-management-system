"use client";

import React from "react";
import { useRouter } from "next/navigation";
import Logo from "@/components/ui/Logo";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { Shield, Activity, Globe, Zap, ArrowRight } from "lucide-react";

export default function LandingPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] relative flex flex-col items-center overflow-x-hidden w-full">
      {/* Background Effects */}
      <div className="fixed inset-0 w-full h-full z-0 pointer-events-none flex justify-center items-center">
        <div className="absolute top-[-10%] w-[60%] h-[60%] bg-[var(--primary)]/10 blur-[150px] rounded-full"></div>
        <div className="absolute bottom-[-10%] w-[60%] h-[60%] bg-[var(--secondary)]/10 blur-[150px] rounded-full"></div>
      </div>

      {/* Navbar */}
      <nav className="w-full max-w-7xl px-6 py-6 flex items-center justify-between z-10 mx-auto">
        <Logo className="w-16 h-16" />
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button 
            onClick={() => router.push('/login')}
            className="px-6 py-2.5 rounded-full bg-[var(--primary)]/10 border border-[var(--primary)]/30 text-[var(--primary)] font-semibold hover:bg-[var(--primary)]/20 transition-all shadow-[0_0_15px_rgba(0,123,255,0.15)]"
          >
            Access Portal
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 w-full max-w-7xl flex flex-col items-center justify-center text-center px-6 z-10 py-20 mx-auto">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--primary)]/10 border border-[var(--primary)]/20 text-[var(--primary)] text-sm font-medium mb-10 shadow-lg shadow-blue-500/5">
          <span className="w-2 h-2 rounded-full bg-[var(--secondary)] animate-pulse"></span>
          Enterprise Intelligence Platform
        </div>
        
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-[var(--foreground)] max-w-5xl tracking-tight mb-8 leading-[1.1]">
          Next-Generation <br/>
          <span className="brand-text-gradient drop-shadow-lg">
            Urban Operations
          </span>
        </h1>
        
        <p className="text-[var(--muted)] text-lg md:text-xl max-w-3xl mx-auto mb-12 leading-relaxed">
          Nexora STMS integrates advanced IoT sensor fusion, drone surveillance fleets, 
          and AI-driven signal intelligence into a unified, centralized command center.
        </p>

        <button 
          onClick={() => router.push('/login')}
          className="group flex items-center justify-center gap-3 px-10 py-5 rounded-full brand-gradient text-white font-bold text-xl hover:shadow-[0_0_30px_rgba(0,224,255,0.35)] transition-all active:scale-95"
        >
          Secure Login Portal
          <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
        </button>

        {/* Feature Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mt-32 w-full">
          {[
            { icon: Activity, title: "Real-Time Tracking", desc: "Live vehicle and pedestrian analytics." },
            { icon: Globe, title: "Signal Intelligence", desc: "Monitor WiFi, Bluetooth, and Cellular signals." },
            { icon: Zap, title: "Drone Fleet Integration", desc: "Command aerial surveillance assets." },
            { icon: Shield, title: "Secure Communications", desc: "End-to-end encrypted incident reporting." }
          ].map((feat, i) => (
            <div key={i} className="flex flex-col items-center text-center p-8 rounded-3xl bg-[var(--card)] border border-[var(--border)] backdrop-blur-md hover:border-[var(--primary)]/30 transition-colors">
              <div className="w-14 h-14 rounded-2xl bg-[var(--primary)]/10 flex items-center justify-center mb-6 shadow-lg shadow-blue-500/10 border border-[var(--primary)]/20">
                <feat.icon className="w-7 h-7 text-[var(--primary)]" />
              </div>
              <h3 className="text-[var(--foreground)] text-lg font-bold mb-3">{feat.title}</h3>
              <p className="text-[var(--muted)] text-sm leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="w-full text-center py-8 text-[var(--muted)] text-sm z-10 mt-auto border-t border-[var(--border)]">
        &copy; {new Date().getFullYear()} Nexora Technologies. All rights reserved. Highly Confidential.
      </footer>
    </div>
  );
}
