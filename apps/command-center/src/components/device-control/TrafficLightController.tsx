"use client";

import React, { useState, useEffect } from "react";
import {
  Circle,
  Clock,
  Siren,
  Settings,
  RotateCw,
  Shield,
  Activity,
} from "lucide-react";
import clsx from "clsx";
import type { Device } from "@/context/DeviceContext";

interface Phase {
  id: number;
  name: string;
  state: "red" | "yellow" | "green";
  duration: number;
  next: "red" | "yellow" | "green";
}

interface TrafficLightControllerProps {
  device: Device;
  onCommand: (command: any) => Promise<void>;
}

export default function TrafficLightController({ device, onCommand }: TrafficLightControllerProps) {
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"fixed" | "adaptive" | "manual" | "emergency">("adaptive");
  const [phases, setPhases] = useState<Phase[]>([
    { id: 1, name: "North-South", state: "green", duration: 45, next: "yellow" },
    { id: 2, name: "East-West", state: "red", duration: 50, next: "green" },
    { id: 3, name: "Left Turn N-S", state: "red", duration: 55, next: "green" },
    { id: 4, name: "Left Turn E-W", state: "red", duration: 60, next: "green" },
  ]);
  const [cycle, setCycle] = useState(120);
  const [commandLog, setCommandLog] = useState<Array<{ time: string; command: string; status: string }>>([]);

  const logCommand = (command: string, status: "success" | "error") => {
    setCommandLog(prev => [{
      time: new Date().toLocaleTimeString(),
      command,
      status,
    }, ...prev].slice(0, 10));
  };

  const sendCommand = async (command: any, description: string) => {
    setLoading(true);
    try {
      await onCommand(command);
      logCommand(description, "success");
    } catch (err) {
      logCommand(description, "error");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Mode Changes
  const handleSetMode = async (newMode: typeof mode) => {
    setMode(newMode);
    await sendCommand(
      { command: `${newMode}_mode` },
      `Switch to ${newMode} mode`
    );
  };

  // Emergency Vehicle Priority
  const handleEmergencyMode = async () => {
    await sendCommand(
      { command: "emergency_mode", params: { priority: "emergency" } },
      "Activate emergency vehicle priority"
    );
    setMode("emergency");
  };

  // Manual Phase Control
  const handleSetPhase = async (phaseId: number, duration: number) => {
    await sendCommand(
      { command: "set_phase", params: { phaseId, duration } },
      `Set phase ${phaseId} to ${duration}s`
    );
    
    setPhases(prev => prev.map(p => 
      p.id === phaseId ? { ...p, duration } : p
    ));
  };

  // All Red (Clear Intersection)
  const handleAllRed = async () => {
    await sendCommand(
      { command: "all_red" },
      "Clear intersection - all red"
    );
  };

  // Sync with Adjacent Lights (Green Wave)
  const handleSync = async () => {
    await sendCommand(
      { command: "sync", params: { corridor: "main" } },
      "Synchronize with corridor"
    );
  };

  // Phase state colors
  const getPhaseColor = (state: Phase["state"]) => {
    switch (state) {
      case "green": return "bg-emerald-500";
      case "yellow": return "bg-amber-500";
      case "red": return "bg-rose-500";
    }
  };

  return (
    <div className="space-y-4">
      {/* Intersection Visualization */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
        <div className="relative aspect-square max-w-md mx-auto">
          {/* Intersection */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative h-full w-full">
              {/* Roads */}
              <div className="absolute left-1/2 top-0 h-full w-16 -translate-x-1/2 bg-slate-700" />
              <div className="absolute left-0 top-1/2 h-16 w-full -translate-y-1/2 bg-slate-700" />
              <div className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 bg-slate-800" />

              {/* Traffic Lights */}
              {phases.map((phase, i) => {
                const positions = [
                  { top: "10%", left: "50%", transform: "translateX(-50%)" }, // North
                  { top: "50%", right: "10%", transform: "translateY(-50%)" }, // East
                  { bottom: "10%", left: "50%", transform: "translateX(-50%)" }, // South
                  { top: "50%", left: "10%", transform: "translateY(-50%)" }, // West
                ];
                const pos = positions[i];

                return (
                  <div
                    key={phase.id}
                    className="absolute rounded-lg border-2 border-slate-600 bg-slate-900 p-2"
                    style={pos}
                  >
                    <div className="space-y-1">
                      <div className={clsx("h-4 w-4 rounded-full", phase.state === "red" ? getPhaseColor("red") : "bg-slate-700")} />
                      <div className={clsx("h-4 w-4 rounded-full", phase.state === "yellow" ? getPhaseColor("yellow") : "bg-slate-700")} />
                      <div className={clsx("h-4 w-4 rounded-full", phase.state === "green" ? getPhaseColor("green") : "bg-slate-700")} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        
        <div className="mt-4 text-center">
          <p className="text-sm font-bold text-[var(--foreground)]">{device.name}</p>
          <p className="text-xs text-[var(--muted)]">
            Mode: <span className="capitalize font-bold text-[var(--primary)]">{mode}</span> | Cycle: {cycle}s
          </p>
        </div>
      </div>

      {/* Control Modes */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[var(--muted)]">Control Mode</p>
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          <button
            onClick={() => handleSetMode("fixed")}
            disabled={loading}
            className={clsx(
              "flex flex-col items-center gap-2 rounded-lg border p-3 transition-all active:scale-95 disabled:opacity-50",
              mode === "fixed"
                ? "border-[var(--primary)] bg-[var(--primary)]/10"
                : "border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary)]"
            )}
          >
            <Clock className="h-5 w-5" />
            <span className="text-xs font-bold">Fixed</span>
          </button>
          
          <button
            onClick={() => handleSetMode("adaptive")}
            disabled={loading}
            className={clsx(
              "flex flex-col items-center gap-2 rounded-lg border p-3 transition-all active:scale-95 disabled:opacity-50",
              mode === "adaptive"
                ? "border-[var(--primary)] bg-[var(--primary)]/10"
                : "border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary)]"
            )}
          >
            <Activity className="h-5 w-5" />
            <span className="text-xs font-bold">Adaptive</span>
          </button>
          
          <button
            onClick={() => handleSetMode("manual")}
            disabled={loading}
            className={clsx(
              "flex flex-col items-center gap-2 rounded-lg border p-3 transition-all active:scale-95 disabled:opacity-50",
              mode === "manual"
                ? "border-[var(--primary)] bg-[var(--primary)]/10"
                : "border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary)]"
            )}
          >
            <Settings className="h-5 w-5" />
            <span className="text-xs font-bold">Manual</span>
          </button>
          
          <button
            onClick={handleEmergencyMode}
            disabled={loading}
            className={clsx(
              "flex flex-col items-center gap-2 rounded-lg border p-3 transition-all active:scale-95 disabled:opacity-50",
              mode === "emergency"
                ? "border-rose-500 bg-rose-500/10 text-rose-400"
                : "border-[var(--border)] bg-[var(--background)] hover:border-rose-500 hover:text-rose-400"
            )}
          >
            <Siren className="h-5 w-5" />
            <span className="text-xs font-bold">Emergency</span>
          </button>
        </div>
      </div>

      {/* Phase Controls */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[var(--muted)]">Phase Timing</p>
        <div className="space-y-3">
          {phases.map(phase => (
            <div key={phase.id} className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
              <div className="flex items-center gap-3">
                <div className={clsx("h-4 w-4 rounded-full", getPhaseColor(phase.state))} />
                <div>
                  <p className="text-sm font-bold text-[var(--foreground)]">{phase.name}</p>
                  <p className="text-xs text-[var(--muted)]">Phase {phase.id}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={phase.duration}
                  onChange={(e) => {
                    const newDuration = parseInt(e.target.value);
                    setPhases(prev => prev.map(p => 
                      p.id === phase.id ? { ...p, duration: newDuration } : p
                    ));
                  }}
                  className="w-16 rounded border border-[var(--border)] bg-[var(--background)] px-2 py-1 text-center text-sm font-bold text-[var(--foreground)]"
                  min="10"
                  max="120"
                />
                <span className="text-xs text-[var(--muted)]">sec</span>
                <button
                  onClick={() => handleSetPhase(phase.id, phase.duration)}
                  disabled={loading}
                  className="rounded-lg bg-[var(--primary)] px-3 py-1 text-xs font-bold text-white hover:bg-[var(--primary)]/90 disabled:opacity-50"
                >
                  Apply
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[var(--muted)]">Quick Actions</p>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleAllRed}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 font-bold text-rose-400 hover:bg-rose-500/20 active:scale-95 disabled:opacity-50"
          >
            <Shield className="h-4 w-4" />
            All Red
          </button>
          
          <button
            onClick={handleSync}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 font-bold hover:border-[var(--primary)] active:scale-95 disabled:opacity-50"
          >
            <RotateCw className="h-4 w-4" />
            Sync Corridor
          </button>
        </div>
      </div>

      {/* Command Log */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[var(--muted)]">Command Log</p>
        <div className="max-h-32 space-y-1 overflow-y-auto">
          {commandLog.map((log, i) => (
            <div key={i} className="flex items-center gap-2 text-xs">
              <span className="font-mono text-[var(--muted)]">{log.time}</span>
              <span className={log.status === "success" ? "text-emerald-400" : "text-rose-400"}>
                {log.command}
              </span>
            </div>
          ))}
          {commandLog.length === 0 && (
            <p className="text-center text-xs text-[var(--muted)]">No commands sent yet</p>
          )}
        </div>
      </div>
    </div>
  );
}
