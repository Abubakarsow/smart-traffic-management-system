"use client";

import React, { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { Box, Play, Pause, RefreshCw, Layers, Wind, Users, CloudRain, AlertTriangle, TrafficCone, ShieldAlert, Activity, Clock, Terminal } from "lucide-react";
import clsx from "clsx";

const TrafficMap = dynamic(() => import("@/components/dashboard/TrafficMap"), { ssr: false });

type AnomalyType = "none" | "congestion" | "accident" | "weather";

interface SimLog {
  id: number;
  time: string;
  message: string;
  type: "info" | "warning" | "critical";
}

export default function DigitalTwinPage() {
  const [isSimulating, setIsSimulating] = useState(false);
  const [activeAnomaly, setActiveAnomaly] = useState<AnomalyType>("none");
  
  // Environment Params
  const [timeOfDay, setTimeOfDay] = useState(14); // 14:00
  const [weatherSeverity, setWeatherSeverity] = useState(15);
  const [pedestrianDensity, setPedestrianDensity] = useState(60);

  // Metrics
  const [activeAgents, setActiveAgents] = useState(1420);
  const [engineLoad, setEngineLoad] = useState(24);
  const [fps, setFps] = useState(60);

  // Logs
  const [logs, setLogs] = useState<SimLog[]>([
    { id: 1, time: new Date().toLocaleTimeString(), message: "Engine initialized. Ready for simulation.", type: "info" }
  ]);
  const logsEndRef = useRef<HTMLDivElement>(null);

  const addLog = (message: string, type: "info" | "warning" | "critical" = "info") => {
    setLogs(prev => [...prev.slice(-49), {
      id: Date.now(),
      time: new Date().toLocaleTimeString(),
      message,
      type
    }]);
  };

  useEffect(() => {
    if (logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [logs]);

  useEffect(() => {
    let interval: any;
    if (isSimulating) {
      addLog("Simulation started.", "info");
      interval = setInterval(() => {
        // Dynamic state based on anomaly
        let agentDelta = Math.floor(Math.random() * 20) - 10;
        let targetLoad = 24 + (pedestrianDensity / 10);
        let targetFps = 60;

        if (activeAnomaly === "congestion") {
          agentDelta += 15;
          targetLoad += 30;
          targetFps -= 15;
          if (Math.random() > 0.8) addLog("Heavy congestion detected in sector 4.", "warning");
        } else if (activeAnomaly === "accident") {
          agentDelta -= 25;
          targetLoad += 45;
          targetFps -= 25;
          if (Math.random() > 0.9) addLog("Collision physics calculated for anomaly.", "critical");
        } else if (activeAnomaly === "weather") {
          targetLoad += (weatherSeverity / 2);
          targetFps -= Math.floor(weatherSeverity / 5);
          if (Math.random() > 0.85) addLog("Adjusting agent traction models for wet conditions.", "warning");
        }

        setActiveAgents(prev => Math.max(0, Math.min(prev + agentDelta, 5000)));
        setEngineLoad(prev => {
          const delta = (targetLoad - prev) * 0.1;
          return Math.min(100, Math.max(0, prev + delta + (Math.random() * 4 - 2)));
        });
        setFps(prev => {
          const delta = (targetFps - prev) * 0.2;
          return Math.max(10, Math.min(60, prev + delta + (Math.random() * 2 - 1)));
        });

      }, 1000);
    } else {
      addLog("Simulation paused.", "info");
      setEngineLoad(0);
      setFps(60);
    }
    return () => clearInterval(interval);
  }, [isSimulating, activeAnomaly, pedestrianDensity, weatherSeverity]);

  const toggleAnomaly = (type: AnomalyType) => {
    if (activeAnomaly === type) {
      setActiveAnomaly("none");
      addLog(`Anomaly [${type}] neutralized.`, "info");
    } else {
      setActiveAnomaly(type);
      addLog(`Anomaly [${type}] injected into simulation.`, type === "accident" ? "critical" : "warning");
    }
  };

  return (
    <div className="flex flex-col h-full space-y-6">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-white flex items-center gap-3">
            <Box className="w-8 h-8 text-blue-500 animate-pulse" />
            Digital Twin Engine
          </h2>
          <p className="text-slate-400">Hyper-realistic urban mobility simulation and anomaly testing</p>
        </div>
        
        <div className="flex gap-4">
           <div className="bg-[#0f172a] border border-white/5 rounded-xl p-2 flex gap-1 shadow-lg shadow-black/50">
              <button 
                onClick={() => setIsSimulating(!isSimulating)}
                className={clsx(
                  "px-5 py-2.5 rounded-lg flex items-center gap-2 font-bold transition-all relative overflow-hidden group",
                  isSimulating 
                    ? "bg-rose-500/10 text-rose-400 border border-rose-500/30 hover:bg-rose-500/20 shadow-[0_0_15px_-3px_rgba(244,63,94,0.3)]" 
                    : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20 shadow-[0_0_15px_-3px_rgba(16,185,129,0.3)]"
                )}
              >
                {isSimulating && <span className="absolute inset-0 bg-rose-500/10 animate-ping opacity-20"></span>}
                {isSimulating ? <Pause className="w-4 h-4 relative z-10" /> : <Play className="w-4 h-4 relative z-10" />}
                <span className="relative z-10">{isSimulating ? "Halt Simulation" : "Initialize Engine"}</span>
              </button>
              <button 
                onClick={() => {
                  setActiveAgents(1420);
                  setActiveAnomaly("none");
                  addLog("Simulation state reset.", "info");
                }}
                className="px-3 py-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors flex items-center gap-2"
              >
                 <RefreshCw className="w-4 h-4" />
                 <span className="text-sm font-medium">Reset</span>
              </button>
           </div>
        </div>
      </header>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0">
        
        {/* Left Control Panel */}
        <div className="lg:col-span-3 space-y-6 overflow-y-auto pr-2 custom-scrollbar flex flex-col">
           
           {/* Anomaly Injection Grid */}
           <div className="bg-[#0f172a] border border-white/5 rounded-2xl p-5 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <ShieldAlert className="w-24 h-24" />
              </div>
              <h3 className="text-xs font-bold text-slate-400 mb-4 uppercase tracking-widest flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-500" />
                Anomaly Injection
              </h3>
              <div className="grid grid-cols-2 gap-3 relative z-10">
                 <AnomalyButton 
                    active={activeAnomaly === "congestion"} 
                    onClick={() => toggleAnomaly("congestion")}
                    icon={TrafficCone} label="Congestion" color="amber" 
                 />
                 <AnomalyButton 
                    active={activeAnomaly === "accident"} 
                    onClick={() => toggleAnomaly("accident")}
                    icon={AlertTriangle} label="Collision" color="rose" 
                 />
                 <AnomalyButton 
                    active={activeAnomaly === "weather"} 
                    onClick={() => toggleAnomaly("weather")}
                    icon={CloudRain} label="Weather" color="blue" 
                 />
                 <AnomalyButton 
                    active={activeAnomaly === "none"} 
                    onClick={() => setActiveAnomaly("none")}
                    icon={ShieldAlert} label="Clear All" color="slate" 
                 />
              </div>
           </div>

           {/* Environment Sliders */}
           <div className="bg-[#0f172a] border border-white/5 rounded-2xl p-5 shadow-xl">
              <h3 className="text-xs font-bold text-slate-400 mb-6 uppercase tracking-widest flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-500" />
                Environment Sync
              </h3>
              <div className="space-y-6">
                 <SimSlider 
                    icon={Clock} label="Time of Day" 
                    value={timeOfDay} min={0} max={24} 
                    onChange={setTimeOfDay} unit=":00"
                    color="indigo"
                 />
                 <SimSlider 
                    icon={Wind} label="Weather Severity" 
                    value={weatherSeverity} min={0} max={100} 
                    onChange={setWeatherSeverity} unit="%"
                    color="blue"
                 />
                 <SimSlider 
                    icon={Users} label="Pedestrian Density" 
                    value={pedestrianDensity} min={0} max={100} 
                    onChange={setPedestrianDensity} unit="%"
                    color="emerald"
                 />
              </div>
           </div>

           {/* Live Metrics */}
           <div className="bg-[#0f172a] border border-white/5 rounded-2xl p-5 shadow-xl flex-1 flex flex-col">
              <h3 className="text-xs font-bold text-slate-400 mb-4 uppercase tracking-widest flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-500" />
                Telemetry
              </h3>
              <div className="space-y-4 flex-1">
                 <MetricBar label="Active Agents" value={activeAgents} max={5000} color="blue" format={(v: number) => v.toLocaleString()} />
                 <MetricBar label="Engine Compute Load" value={engineLoad} max={100} color={engineLoad > 80 ? "rose" : "emerald"} format={(v: number) => `${v.toFixed(1)}%`} />
                 <MetricBar label="Simulation Framerate" value={fps} max={60} color={fps < 30 ? "amber" : "emerald"} format={(v: number) => `${Math.round(v)} FPS`} />
              </div>
           </div>

        </div>

        {/* Main Viewport & Console */}
        <div className="lg:col-span-9 flex flex-col gap-6 h-full">
            
            {/* 3D Map Container */}
            <div className={clsx(
               "flex-1 bg-[#0f172a] rounded-2xl overflow-hidden relative group transition-all duration-500 border-2",
               isSimulating 
                  ? (activeAnomaly === "accident" ? "border-rose-500/40 shadow-[0_0_30px_-5px_rgba(244,63,94,0.3)]" : 
                     activeAnomaly === "congestion" ? "border-amber-500/40 shadow-[0_0_30px_-5px_rgba(245,158,11,0.3)]" :
                     "border-blue-500/40 shadow-[0_0_30px_-5px_rgba(59,130,246,0.2)]")
                  : "border-white/5 shadow-xl"
            )}>
               <TrafficMap />
               
               {/* Scanning Overlay Effect */}
               {isSimulating && (
                  <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden rounded-2xl mix-blend-screen opacity-30">
                     <div className="w-full h-full bg-[linear-gradient(transparent_0%,rgba(59,130,246,0.1)_50%,transparent_100%)] animate-[scan_3s_ease-in-out_infinite_alternate]" style={{ backgroundSize: '100% 200%' }}></div>
                  </div>
               )}
               
               {/* Overlay Data */}
               <div className="absolute top-4 left-4 z-20 flex gap-2">
                  <div className="px-3 py-1.5 bg-black/70 backdrop-blur-md border border-white/10 rounded-lg text-xs font-mono text-white flex items-center gap-2">
                     <span className={clsx("w-2 h-2 rounded-full", isSimulating ? "bg-emerald-500 animate-pulse" : "bg-rose-500")}></span>
                     {isSimulating ? "ENGINE_ACTIVE" : "ENGINE_HALTED"}
                  </div>
                  {activeAnomaly !== "none" && (
                     <div className="px-3 py-1.5 bg-rose-500/20 backdrop-blur-md border border-rose-500/30 rounded-lg text-xs font-mono text-rose-400 animate-pulse flex items-center gap-2">
                        <AlertTriangle className="w-3 h-3" />
                        ANOMALY_INJECTED
                     </div>
                  )}
               </div>
            </div>

            {/* Terminal Logs */}
            <div className="h-48 bg-[#0f172a] border border-white/5 rounded-2xl flex flex-col shadow-xl overflow-hidden">
               <div className="flex items-center gap-2 px-4 py-3 bg-white/[0.02] border-b border-white/5">
                  <Terminal className="w-4 h-4 text-slate-500" />
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Simulation Event Log</span>
               </div>
               <div className="flex-1 p-4 overflow-y-auto font-mono text-xs space-y-2 custom-scrollbar">
                  {logs.map((log) => (
                     <div key={log.id} className={clsx(
                        "flex gap-3",
                        log.type === "info" ? "text-slate-400" :
                        log.type === "warning" ? "text-amber-400" :
                        "text-rose-400"
                     )}>
                        <span className="text-slate-600 opacity-70">[{log.time}]</span>
                        <span>{log.message}</span>
                     </div>
                  ))}
                  <div ref={logsEndRef} />
               </div>
            </div>

        </div>
      </div>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes scan {
          0% { background-position: 0% -100%; }
          100% { background-position: 0% 200%; }
        }
      `}} />
    </div>
  );
}

function AnomalyButton({ icon: Icon, label, color, active, onClick }: any) {
  const colorMap = {
     slate: { bg: "bg-slate-500/10", border: "border-slate-500/20", text: "text-slate-400", activeBg: "bg-slate-500/30", activeBorder: "border-slate-500/50", shadow: "" },
     amber: { bg: "bg-amber-500/10", border: "border-amber-500/20", text: "text-amber-500", activeBg: "bg-amber-500/20", activeBorder: "border-amber-500/50", shadow: "shadow-[0_0_15px_-3px_rgba(245,158,11,0.3)]" },
     rose: { bg: "bg-rose-500/10", border: "border-rose-500/20", text: "text-rose-500", activeBg: "bg-rose-500/20", activeBorder: "border-rose-500/50", shadow: "shadow-[0_0_15px_-3px_rgba(244,63,94,0.3)]" },
     blue: { bg: "bg-blue-500/10", border: "border-blue-500/20", text: "text-blue-500", activeBg: "bg-blue-500/20", activeBorder: "border-blue-500/50", shadow: "shadow-[0_0_15px_-3px_rgba(59,130,246,0.3)]" },
  };

  const style = colorMap[color as keyof typeof colorMap];

  return (
    <button 
      onClick={onClick}
      className={clsx(
         "flex flex-col items-center justify-center gap-2 p-3 rounded-xl border transition-all duration-300",
         active ? `${style.activeBg} ${style.activeBorder} ${style.shadow || ''}` : `${style.bg} ${style.border} hover:bg-white/5 opacity-70 hover:opacity-100`
      )}
    >
      <Icon className={clsx("w-5 h-5", active ? style.text : "text-slate-400")} />
      <span className={clsx("text-[10px] font-bold uppercase tracking-wider", active ? style.text : "text-slate-400")}>
         {label}
      </span>
    </button>
  );
}

function SimSlider({ icon: Icon, label, value, min, max, onChange, unit, color }: any) {
  const colorClass = {
     indigo: "accent-indigo-500",
     blue: "accent-blue-500",
     emerald: "accent-emerald-500",
  }[color as string] || "accent-blue-500";

  return (
    <div>
      <div className="flex justify-between items-center mb-2">
         <div className="flex items-center gap-2 text-slate-400">
            <Icon className="w-4 h-4" />
            <span className="text-xs font-bold uppercase">{label}</span>
         </div>
         <span className={`text-xs font-mono font-bold text-${color}-400`}>{value}{unit}</span>
      </div>
      <input 
         type="range" 
         min={min} 
         max={max} 
         value={value}
         onChange={(e) => onChange(parseInt(e.target.value))}
         className={clsx("w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer", colorClass)}
      />
    </div>
  );
}

function MetricBar({ label, value, max, color, format }: any) {
  const percent = Math.min(100, Math.max(0, (value / max) * 100));
  
  const bgClass = {
     emerald: "bg-emerald-500",
     blue: "bg-blue-500",
     rose: "bg-rose-500",
     amber: "bg-amber-500",
  }[color as string] || "bg-blue-500";

  const textClass = {
     emerald: "text-emerald-400",
     blue: "text-blue-400",
     rose: "text-rose-400",
     amber: "text-amber-400",
  }[color as string] || "text-blue-400";

  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
         <span className="text-slate-400 font-medium">{label}</span>
         <span className={clsx("font-mono font-bold", textClass)}>{format(value)}</span>
      </div>
      <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
         <div className={clsx("h-full transition-all duration-300", bgClass)} style={{ width: `${percent}%` }}></div>
      </div>
    </div>
  );
}
