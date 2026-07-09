"use client";

import React from "react";
import SettingsPanel from "@/components/dashboard/SettingsPanel";

export default function SettingsPage() {
  return (
    <div className="h-full min-h-[80vh]">
      <SettingsPanel isGlobalConfig={false} />
    </div>
  );
}
