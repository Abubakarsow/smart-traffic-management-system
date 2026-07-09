"use client";

import React, { useState } from "react";
import { X, Loader2 } from "lucide-react";
import type { Device } from "@/context/DeviceContext";
import CCTVController from "./CCTVController";
import TrafficLightController from "./TrafficLightController";
import clsx from "clsx";

interface DeviceControllerProps {
  device: Device;
  onClose?: () => void;
  compact?: boolean;
}

const IOT_MANAGER_URL = process.env.NEXT_PUBLIC_IOT_MANAGER_URL || "http://localhost:3006";

export default function DeviceController({ device, onClose, compact = false }: DeviceControllerProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendCommand = async (command: any) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${IOT_MANAGER_URL}/api/devices/${device.id}/command`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(command),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Command failed");
      }

      return await response.json();
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const renderController = () => {
    switch (device.type) {
      case "drone":
        return (
          <div className="p-4 text-center">
            <p className="text-sm text-[var(--muted)]">
              Drone controls available in <strong>UAV Fleet Command</strong> section
            </p>
          </div>
        );

      case "cctv":
        return <CCTVController device={device} onCommand={sendCommand} />;

      case "traffic_light":
        return <TrafficLightController device={device} onCommand={sendCommand} />;

      case "sensor":
        return (
          <div className="space-y-4 p-4">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
              <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[var(--muted)]">Sensor Configuration</p>
              <div className="space-y-2">
                <button
                  onClick={() => sendCommand({ command: "calibrate" })}
                  disabled={loading}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-2 font-bold hover:border-[var(--primary)] disabled:opacity-50"
                >
                  Calibrate Sensor
                </button>
                <button
                  onClick={() => sendCommand({ command: "reset" })}
                  disabled={loading}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-2 font-bold hover:border-[var(--primary)] disabled:opacity-50"
                >
                  Reset to Default
                </button>
              </div>
            </div>
            
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
              <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[var(--muted)]">Data Collection</p>
              <div className="space-y-2">
                <div className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
                  <span className="text-sm font-bold">Polling Interval</span>
                  <select
                    onChange={(e) => sendCommand({ command: "set_interval", params: { interval: parseInt(e.target.value) } })}
                    className="rounded border border-[var(--border)] bg-[var(--background)] px-2 py-1 text-sm"
                    disabled={loading}
                  >
                    <option value="1000">1 sec</option>
                    <option value="5000">5 sec</option>
                    <option value="10000">10 sec</option>
                    <option value="30000">30 sec</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        );

      case "v2x":
        return (
          <div className="space-y-4 p-4">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
              <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[var(--muted)]">V2X Configuration</p>
              <div className="space-y-2">
                <div className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
                  <span className="text-sm font-bold">Broadcast Range</span>
                  <input
                    type="range"
                    min="100"
                    max="500"
                    step="50"
                    defaultValue="300"
                    onChange={(e) => sendCommand({ command: "set_range", params: { range: parseInt(e.target.value) } })}
                    className="w-32"
                    disabled={loading}
                  />
                  <span className="text-sm text-[var(--muted)]">300m</span>
                </div>
                
                <button
                  onClick={() => sendCommand({ command: "broadcast_test" })}
                  disabled={loading}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-2 font-bold hover:border-[var(--primary)] disabled:opacity-50"
                >
                  Send Test Broadcast
                </button>
              </div>
            </div>
          </div>
        );

      case "radar":
        return (
          <div className="space-y-4 p-4">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
              <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[var(--muted)]">Radar Configuration</p>
              <div className="space-y-2">
                <div className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
                  <span className="text-sm font-bold">Scan Range</span>
                  <input
                    type="range"
                    min="100"
                    max="1000"
                    step="100"
                    defaultValue="800"
                    onChange={(e) => sendCommand({ command: "set_range", params: { range: parseInt(e.target.value) } })}
                    className="w-32"
                    disabled={loading}
                  />
                  <span className="text-sm text-[var(--muted)]">800m</span>
                </div>
                
                <div className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
                  <span className="text-sm font-bold">Sensitivity</span>
                  <select
                    onChange={(e) => sendCommand({ command: "set_sensitivity", params: { level: e.target.value } })}
                    className="rounded border border-[var(--border)] bg-[var(--background)] px-2 py-1 text-sm"
                    disabled={loading}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="p-8 text-center">
            <p className="text-sm text-[var(--muted)]">
              Control panel for {device.type} coming soon
            </p>
          </div>
        );
    }
  };

  if (compact) {
    return (
      <div className="relative">
        {loading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <Loader2 className="h-8 w-8 animate-spin text-white" />
          </div>
        )}
        {error && (
          <div className="mb-4 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-400">
            {error}
          </div>
        )}
        {renderController()}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--border)] bg-[var(--card)] p-4">
          <div>
            <h2 className="text-xl font-black text-[var(--foreground)]">{device.name}</h2>
            <p className="text-sm text-[var(--muted)]">
              {device.id} • <span className="capitalize">{device.type}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-2 hover:border-[var(--primary)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="relative p-4">
          {loading && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/50 backdrop-blur-sm">
              <Loader2 className="h-8 w-8 animate-spin text-white" />
            </div>
          )}
          
          {error && (
            <div className="mb-4 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-400">
              {error}
            </div>
          )}

          {renderController()}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--background)] p-4">
          <div className="flex items-center gap-2">
            <div className={clsx(
              "h-2 w-2 rounded-full",
              device.status === "active" ? "bg-emerald-400" :
              device.status === "maintenance" ? "bg-amber-400" :
              "bg-slate-400"
            )} />
            <span className="text-xs font-bold capitalize text-[var(--muted)]">
              {device.status}
            </span>
          </div>
          
          <button
            onClick={onClose}
            className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-2 text-sm font-bold hover:border-[var(--primary)]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
