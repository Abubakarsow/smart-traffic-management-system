"use client";

import React from "react";
import { Plus, ShieldAlert } from "lucide-react";

export default function IssueClearancePage() {
  return (
    <div className="flex flex-col items-center justify-center h-[70vh] text-slate-400">
      <ShieldAlert className="w-16 h-16 mb-4 text-indigo-500/50" />
      <h2 className="text-2xl font-semibold text-white mb-2">Issue Security Clearance</h2>
      <p>The form to onboard new personnel and issue access cards is under development.</p>
    </div>
  );
}
