"use client";

import React from "react";
import { Activity } from "lucide-react";

export default function TrafficEnginePage() {
  return (
    <div className="flex flex-col items-center justify-center h-[70vh] text-slate-400">
      <Activity className="w-16 h-16 mb-4 text-blue-500/50" />
      <h2 className="text-2xl font-semibold text-white mb-2">Traffic Engine Metrics</h2>
      <p>Real-time node analysis graph is under development.</p>
    </div>
  );
}
