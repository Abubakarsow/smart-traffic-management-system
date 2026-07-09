"use client";

import React, { useState } from "react";
import { useSettings, MapStyle, RefreshRate } from "@/context/SettingsContext";
import { Settings, Map as MapIcon, RefreshCw, Zap, Bell, CheckCircle2, Sliders, Moon, Sun, Layers, Eye } from "lucide-react";
import clsx from "clsx";

export default function SettingsPanel({ isGlobalConfig = false }: { isGlobalConfig?: boolean }) {
  const { settings, updateSetting, resetSettings } = useSettings();
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
    }, 600);
  };

  const mapStyleOptions: { id: MapStyle; label: string; icon: any; desc: string }[] = [
    { id: "dark", label: "Dark Mode", icon: Moon, desc: "High-contrast midnight theme" },
    { id: "light", label: "Light Mode", icon: Sun, desc: "Clean and bright daylight theme" },
    { id: "satellite", label: "Satellite", icon: Layers, desc: "Real-world aerial imagery" },
  ];

  const refreshOptions: { id: RefreshRate; label: string }[] = [
    { id: 5, label: "5s (Realtime)" },
    { id: 15, label: "15s (Standard)" },
    { id: 30, label: "30s (Eco)" },
    { id: 60, label: "60s (Slow)" },
  ];

  return (
    <div className="flex flex-col h-full space-y-6 animate-in fade-in zoom-in-95 duration-500 max-w-5xl mx-auto w-full pb-10">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white flex items-center gap-3">
            <Sliders className="w-8 h-8 text-blue-500" />
            {isGlobalConfig ? "Global System Configuration" : "Regional Dashboard Settings"}
          </h2>
          <p className="text-slate-400 mt-1">
            {isGlobalConfig 
              ? "Modify core parameters that affect the entire smart traffic infrastructure."
              : "Customize your local dashboard view, refresh rates, and visual preferences."}
          </p>
        </div>
        
        <div className="flex gap-3">
          <button 
            onClick={resetSettings}
            className="px-5 py-2.5 rounded-xl font-bold text-slate-400 border border-slate-700 hover:bg-slate-800 hover:text-white transition-all shadow-sm"
          >
            Reset Defaults
          </button>
          <button 
            onClick={handleSave}
            className="group relative flex items-center justify-center gap-2 bg-gradient-to-b from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white px-6 py-2.5 rounded-xl font-bold border border-blue-400/30 shadow-[0_0_15px_-3px_rgba(59,130,246,0.4)] transition-all hover:shadow-[0_0_20px_-3px_rgba(59,130,246,0.6)] hover:-translate-y-0.5 active:scale-95 overflow-hidden"
          >
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out"></div>
            {isSaving ? (
              <span className="flex items-center gap-2 relative z-10">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Applying...
              </span>
            ) : (
              <span className="flex items-center gap-2 relative z-10">
                <CheckCircle2 className="w-5 h-5" />
                Save Changes
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: UI Preferences */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Map Tile Configuration */}
          <div className="bg-[#0f172a]/80 backdrop-blur-xl rounded-3xl border border-white/5 shadow-2xl overflow-hidden relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="p-8 relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                  <MapIcon className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Map Visual Engine</h3>
                  <p className="text-xs text-slate-400">Select the active tile layer for live traffic monitoring.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {mapStyleOptions.map((opt) => {
                  const Icon = opt.icon;
                  const isActive = settings.mapStyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => updateSetting("mapStyle", opt.id)}
                      className={clsx(
                        "relative flex flex-col items-center justify-center p-6 rounded-2xl border transition-all duration-300 overflow-hidden text-center",
                        isActive 
                          ? "bg-blue-500/10 border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.15)] -translate-y-1" 
                          : "bg-[#020617]/50 border-white/5 hover:border-white/20 hover:bg-white/5"
                      )}
                    >
                      {isActive && <div className="absolute top-0 inset-x-0 h-1 bg-blue-500 shadow-[0_0_10px_#3b82f6]"></div>}
                      <Icon className={clsx("w-8 h-8 mb-3", isActive ? "text-blue-400" : "text-slate-500")} />
                      <span className={clsx("font-bold text-sm", isActive ? "text-white" : "text-slate-300")}>{opt.label}</span>
                      <span className="text-[10px] text-slate-500 mt-1">{opt.desc}</span>
                      
                      {isActive && (
                        <div className="absolute top-3 right-3 w-4 h-4 rounded-full bg-blue-500 flex items-center justify-center shadow-[0_0_8px_#3b82f6]">
                          <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Telemetry settings */}
          <div className="bg-[#0f172a]/80 backdrop-blur-xl rounded-3xl border border-white/5 shadow-2xl p-8">
             <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                  <RefreshCw className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Telemetry Polling Rate</h3>
                  <p className="text-xs text-slate-400">Frequency of fetching live sensor data from IoT devices.</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                 {refreshOptions.map((opt) => {
                    const isActive = settings.refreshRate === opt.id;
                    return (
                       <button
                          key={opt.id}
                          onClick={() => updateSetting("refreshRate", opt.id)}
                          className={clsx(
                             "px-6 py-3 rounded-xl text-sm font-bold border transition-all duration-300 flex items-center gap-2",
                             isActive
                                ? "bg-emerald-500/10 border-emerald-500 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.15)]"
                                : "bg-[#020617]/50 border-white/5 text-slate-400 hover:border-white/20 hover:text-slate-200"
                          )}
                       >
                          {isActive && <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>}
                          {opt.label}
                       </button>
                    )
                 })}
              </div>
          </div>

        </div>

        {/* Right Column: Advanced/System Toggles */}
        <div className="space-y-6">
          <div className="bg-[#0f172a]/80 backdrop-blur-xl rounded-3xl border border-white/5 shadow-2xl p-8 h-full">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
               <Settings className="w-5 h-5 text-indigo-400" />
               System Behaviors
            </h3>

               <div className="space-y-8">
               <div className="flex items-start justify-between gap-4">
                  <div>
                     <p className="text-sm font-bold text-white flex items-center gap-2">
                        {settings.backgroundMode === "dark" ? <Moon className="w-4 h-4 text-cyan-400" /> : <Sun className="w-4 h-4 text-cyan-400" />}
                        Background Mode
                     </p>
                     <p className="text-xs text-slate-400 mt-1 pr-4">
                        Use the default white workspace or switch to Midnight Navy for command center operations.
                     </p>
                  </div>
                  <Toggle 
                     checked={settings.backgroundMode === "dark"} 
                     onChange={(val) => updateSetting("backgroundMode", val ? "dark" : "light")} 
                     activeColor="bg-cyan-500"
                  />
               </div>

               <div className="w-full h-px bg-white/5"></div>

               {/* AI Resolution Toggle */}
               <div className="flex items-start justify-between gap-4">
                  <div>
                     <p className="text-sm font-bold text-white flex items-center gap-2">
                        <Zap className="w-4 h-4 text-amber-400" />
                        AI Auto-Resolution
                     </p>
                     <p className="text-xs text-slate-400 mt-1 pr-4">
                        Allow the AI orchestrator to automatically alter signal timings to clear minor bottlenecks without operator approval.
                     </p>
                  </div>
                  <Toggle 
                     checked={settings.autoResolution} 
                     onChange={(val) => updateSetting("autoResolution", val)} 
                     activeColor="bg-amber-500"
                  />
               </div>

               <div className="w-full h-px bg-white/5"></div>

               {/* Sound Alerts Toggle */}
               <div className="flex items-start justify-between gap-4">
                  <div>
                     <p className="text-sm font-bold text-white flex items-center gap-2">
                        <Bell className="w-4 h-4 text-rose-400" />
                        Critical Sound Alerts
                     </p>
                     <p className="text-xs text-slate-400 mt-1 pr-4">
                        Play auditory warnings when severe incidents (accidents, emergency routing) are detected on the grid.
                     </p>
                  </div>
                  <Toggle 
                     checked={settings.soundAlerts} 
                     onChange={(val) => updateSetting("soundAlerts", val)} 
                     activeColor="bg-rose-500"
                  />
               </div>

               <div className="w-full h-px bg-white/5"></div>

               {/* High Contrast Toggle */}
               <div className="flex items-start justify-between gap-4">
                  <div>
                     <p className="text-sm font-bold text-white flex items-center gap-2">
                        <Eye className="w-4 h-4 text-cyan-400" />
                        High Contrast Dashboard
                     </p>
                     <p className="text-xs text-slate-400 mt-1 pr-4">
                        Increase text contrast and simplify data visualizations for improved accessibility and clarity.
                     </p>
                  </div>
                  <Toggle 
                     checked={settings.highContrast} 
                     onChange={(val) => updateSetting("highContrast", val)} 
                     activeColor="bg-cyan-500"
                  />
               </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

// Custom Toggle Component
function Toggle({ checked, onChange, activeColor = "bg-blue-500" }: { checked: boolean, onChange: (val: boolean) => void, activeColor?: string }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={clsx(
        "relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-[#020617]",
        checked ? activeColor : "bg-slate-700"
      )}
    >
      <span
        aria-hidden="true"
        className={clsx(
          "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
          checked ? "translate-x-5" : "translate-x-0"
        )}
      />
    </button>
  );
}
