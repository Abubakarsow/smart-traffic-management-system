"use client";

import React from "react";
import { Radio } from "lucide-react";

export default function SigintPage() {
  return (
    <div className="flex flex-col items-center justify-center h-[70vh] text-slate-400">
      <Radio className="w-16 h-16 mb-4 text-blue-500/50" />
      <h2 className="text-2xl font-semibold text-white mb-2">Signal Intelligence Module</h2>
      <p>This module is currently under development.</p>
    </div>
  );
}
