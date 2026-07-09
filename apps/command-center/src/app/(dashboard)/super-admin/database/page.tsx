"use client";

import React from "react";
import { Database } from "lucide-react";

export default function DatabasePage() {
  return (
    <div className="flex flex-col items-center justify-center h-[70vh] text-slate-400">
      <Database className="w-16 h-16 mb-4 text-amber-500/50" />
      <h2 className="text-2xl font-semibold text-white mb-2">TimescaleDB Cluster</h2>
      <p>Database queries and indexing stats are under development.</p>
    </div>
  );
}
