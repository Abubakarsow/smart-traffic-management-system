"use client";

import React, { useState } from "react";
import { X, Video, Gauge, Radio, Signal, Battery, MapPin, Activity, Clock, Zap } from "lucide-react";
import type { Device } from "@/context/DeviceContext";
import DeviceController from "@/components/device-control/DeviceController";
import CCTVFeedViewport from "@/components/dashboard/cctv/CCTVFeedViewport";
import clsx from "clsx";

interface DeviceSidePanelProps {
  device: Device | null;
  onClose: () => void;
}

export default function DeviceSidePanel({ device, onClose }: DeviceSidePanelProps) {
  const [showController, setShowController] = useState(false);

  if (!device) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "text-emerald-400 bg-emerald-500/10";
      case "maintenance": return "text-amber-400 bg-amber-500/10";
      case "offline": return "text-slate-400 bg-slate-500/10";
      default: return "text-slate-400 bg-slate-500/10";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "cctv": return Video;
      case "drone": return Activity;
      case "sensor": return Signal;
      case "radar": return Radio;
      default: return MapPin;
    }
  };

  const TypeIcon = getTypeIcon(device.type);

  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Side Panel */}
      <div className="fixed right-0 top-0 bottom-0 z-[101] w-full max-w-md bg-[var(--card)] border-l border-[var(--border)] shadow-2xl animate-in slide-in-from-right duration-300 flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[var(--border)] bg-[var(--background)]">
          <div className="flex items-center gap-3">
            <div className={clsx(
              "p-2 rounded-lg border border-[var(--border)]",
              device.status === "active" ? "bg-[var(--primary)]/10" : "bg-[var(--background)]"
            )}>
              <TypeIcon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-[var(--foreground)]">{device.name}</h3>
              <p className="text-xs text-[var(--muted)]">{device.id}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-[var(--background)] transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          
          {/* Status Banner */}
          <div className={clsx(
            "rounded-xl px-4 py-3 flex items-center justify-between",
            getStatusColor(device.status)
          )}>
            <div className="flex items-center gap-2">
              <span className={clsx(
                "h-2 w-2 rounded-full",
                device.status === "active" ? "bg-emerald-400 animate-pulse" : "bg-slate-400"
              )} />
              <span className="text-sm font-bold capitalize">{device.status}</span>
            </div>
            <span className="text-xs font-bold uppercase tracking-wider">{device.type}</span>
          </div>

          {/* Live Camera Feed for CCTV */}
          {device.type === "cctv" && device.status === "active" && (
            <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-black">
              <div className="flex items-center gap-2 border-b border-[var(--border)] bg-black/80 px-3 py-2">
                <span className="flex items-center gap-1.5 text-xs font-bold text-white">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-500" />
                  LIVE FEED
                </span>
                <span className="ml-auto text-xs text-slate-400">Track-on-detect only</span>
              </div>
              <div className="aspect-video">
                <CCTVFeedViewport
                  cameraId={device.id}
                  cameraLabel={device.name}
                  location={device.coordinates.map((c) => c.toFixed(4)).join(", ")}
                  city="Field Device"
                  isLive
                  showDetections
                />
              </div>
            </div>
          )}

          {/* Telemetry Grid */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)] mb-3">
              Live Telemetry
            </h4>
            <div className="grid grid-cols-2 gap-3">
              
              {/* Location */}
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
                  <MapPin className="h-3 w-3" />
                  <span>Location</span>
                </div>
                <p className="text-sm font-bold text-[var(--foreground)]">
                  {device.coordinates[0].toFixed(4)}, {device.coordinates[1].toFixed(4)}
                </p>
              </div>

              {/* Battery (if available) */}
              {device.battery !== undefined && (
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
                    <Battery className="h-3 w-3" />
                    <span>Battery</span>
                  </div>
                  <p className={clsx(
                    "text-sm font-bold",
                    device.battery > 50 ? "text-emerald-400" :
                    device.battery > 20 ? "text-amber-400" : "text-rose-400"
                  )}>
                    {device.battery}%
                  </p>
                </div>
              )}

              {/* Signal Strength */}
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
                  <Signal className="h-3 w-3" />
                  <span>Signal</span>
                </div>
                <p className="text-sm font-bold text-emerald-400">Strong</p>
              </div>

              {/* Uptime */}
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
                  <Clock className="h-3 w-3" />
                  <span>Uptime</span>
                </div>
                <p className="text-sm font-bold text-[var(--foreground)]">
                  {Math.floor(Math.random() * 48)}h {Math.floor(Math.random() * 60)}m
                </p>
              </div>

              {/* Coverage (if available) */}
              {device.coverage && (
                <div className="space-y-1 col-span-2">
                  <div className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
                    <Radio className="h-3 w-3" />
                    <span>Coverage Radius</span>
                  </div>
                  <p className="text-sm font-bold text-[var(--foreground)]">{device.coverage}m</p>
                </div>
              )}
            </div>
          </div>

          {/* Drone specific telemetry */}
          {device.type === "drone" && device.status === "active" && (
            <>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)] mb-3">
                  Flight Telemetry
                </h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[var(--muted)]">Altitude</span>
                    <span className="text-sm font-bold text-[var(--foreground)]">
                      {Math.floor(Math.random() * 100) + 50}m AGL
                    </span>
                  </div>
                  <div className="h-1 rounded-full bg-[var(--border)] overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full"
                      style={{ width: `${40 + Math.random() * 40}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[var(--muted)]">Ground Speed</span>
                    <span className="text-sm font-bold text-[var(--foreground)]">
                      {Math.floor(Math.random() * 30) + 10} km/h
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[var(--muted)]">Flight Time</span>
                    <span className="text-sm font-bold text-emerald-400">
                      {Math.floor(Math.random() * 45) + 5} min
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[var(--muted)]">Heading</span>
                    <span className="text-sm font-bold text-[var(--foreground)]">
                      {Math.floor(Math.random() * 360)}° {["N", "NE", "E", "SE", "S", "SW", "W", "NW"][Math.floor(Math.random() * 8)]}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[var(--muted)]">GPS Satellites</span>
                    <span className="text-sm font-bold text-emerald-400">
                      {12 + Math.floor(Math.random() * 8)} locked
                    </span>
                  </div>
                </div>
              </div>

              {/* Mission Status */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)] mb-3">
                  Mission Status
                </h4>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-sm font-bold text-emerald-400">Active Patrol</span>
                  </div>
                  <p className="text-xs text-[var(--muted)]">
                    Waypoint {Math.floor(Math.random() * 5) + 1} of 8
                  </p>
                  <div className="h-1.5 rounded-full bg-[var(--border)] overflow-hidden mt-2">
                    <div 
                      className="h-full bg-emerald-400 rounded-full transition-all duration-1000"
                      style={{ width: `${25 + Math.random() * 50}%` }}
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          {/* CCTV specific stream health */}
          {device.type === "cctv" && device.status === "active" && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)] mb-3">
                Stream Health
              </h4>
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-[var(--muted)]">Bitrate</span>
                    <span className="text-sm font-bold text-[var(--foreground)]">
                      {Math.floor(2000 + Math.random() * 2000)} kbps
                    </span>
                  </div>
                  <div className="h-1 rounded-full bg-[var(--border)] overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-purple-400 to-pink-500 rounded-full"
                      style={{ width: `${60 + Math.random() * 30}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-[var(--muted)]">Frame Rate</span>
                  <span className="text-sm font-bold text-emerald-400">
                    {20 + Math.floor(Math.random() * 10)} fps
                  </span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[var(--muted)]">Latency</span>
                  <span className="text-sm font-bold text-emerald-400">
                    {30 + Math.floor(Math.random() * 50)}ms
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-[var(--muted)]">AI Detections</span>
                  <span className="text-sm font-bold text-[var(--foreground)]">
                    {Math.floor(Math.random() * 10)} objects
                  </span>
                </div>

                <div className="pt-2 border-t border-[var(--border)]">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-xs font-bold text-emerald-400">Recording Active</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Traffic Light specific */}
          {device.type === "traffic_light" && device.status === "active" && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)] mb-3">
                Signal Status
              </h4>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex flex-col gap-1.5">
                    <div className="h-5 w-5 rounded-full bg-rose-500 animate-pulse" />
                    <div className="h-5 w-5 rounded-full bg-slate-700" />
                    <div className="h-5 w-5 rounded-full bg-slate-700" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-rose-400 mb-1">RED Phase Active</p>
                    <p className="text-xs text-[var(--muted)]">
                      {15 + Math.floor(Math.random() * 30)}s remaining
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-[var(--border)] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[var(--muted)]">Cycle Time</span>
                    <span className="text-sm font-bold text-[var(--foreground)]">
                      {60 + Math.floor(Math.random() * 60)}s
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[var(--muted)]">Traffic Flow</span>
                    <span className="text-sm font-bold text-emerald-400">
                      {40 + Math.floor(Math.random() * 50)} veh/min
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[var(--muted)]">Mode</span>
                    <span className="text-sm font-bold text-cyan-400">Adaptive</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Recent Activity */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)] mb-3">
              Recent Activity
            </h4>
            <div className="space-y-2">
              {[
                { time: "2m ago", event: "Status check completed", icon: Activity },
                { time: "15m ago", event: "Data sync successful", icon: Zap },
                { time: "1h ago", event: "Configuration updated", icon: Gauge },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-2 text-xs">
                  <item.icon className="h-3 w-3 text-[var(--muted)] mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[var(--foreground)] font-medium">{item.event}</p>
                    <p className="text-[var(--muted)]">{item.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-[var(--border)] bg-[var(--background)] space-y-2">
          {device.status === "active" && (
            <button
              onClick={() => setShowController(true)}
              className="w-full rounded-xl bg-[var(--primary)] px-4 py-3 text-sm font-bold text-white hover:opacity-90 transition-opacity"
            >
              🎮 Control Device
            </button>
          )}
          <button
            onClick={onClose}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm font-bold text-[var(--foreground)] hover:border-[var(--primary)] transition-colors"
          >
            Close
          </button>
        </div>
      </div>

      {/* Device Controller Modal (overlay on side panel) */}
      {showController && (
        <DeviceController
          device={device}
          onClose={() => setShowController(false)}
        />
      )}

      <style jsx>{`
        @keyframes scanline {
          from { top: 0; }
          to { top: 100%; }
        }
      `}</style>
    </>
  );
}
