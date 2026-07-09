"use client";

import React from "react";
import SettingsPanel from "@/components/dashboard/SettingsPanel";

export default function ConfigPage() {
  return (
    <div className="h-full min-h-[80vh]">
      <SettingsPanel isGlobalConfig={true} />
    </div>
  );
}
