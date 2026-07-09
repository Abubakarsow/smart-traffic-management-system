"use client";

import React from "react";
import { ShieldCheck } from "lucide-react";

export default function AuthServicePage() {
  return (
    <div className="flex flex-col items-center justify-center h-[70vh] text-slate-400">
      <ShieldCheck className="w-16 h-16 mb-4 text-emerald-400/50" />
      <h2 className="text-2xl font-semibold text-white mb-2">Auth Service Logs</h2>
      <p>Authentication logs and security metrics are under development.</p>
    </div>
  );
}
