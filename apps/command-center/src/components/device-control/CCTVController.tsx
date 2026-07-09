"use client";

import React, { useState } from "react";
import {
  Camera,
  Video,
  VideoOff,
  ZoomIn,
  ZoomOut,
  Maximize,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Play,
  Square,
  Image as ImageIcon,
} from "lucide-react";
import clsx from "clsx";
import type { Device } from "@/context/DeviceContext";

interface CCTVControllerProps {
  device: Device;
  onCommand: (command: any) => Promise<void>;
}

export default function CCTVController({ device, onCommand }: CCTVControllerProps) {
  const [loading, setLoading] = useState(false);
  const [recording, setRecording] = useState(false);
  const [zoom, setZoom] = useState(1.0);
  const [pan, setPan] = useState(0);
  const [tilt, setTilt] = useState(0);
  const [preset, setPreset] = useState<number | null>(null);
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

  // PTZ Controls
  const handlePan = async (angle: number) => {
    const newPan = Math.max(-180, Math.min(180, pan + angle));
    setPan(newPan);
    await sendCommand({ command: "pan", params: { angle: newPan } }, `Pan ${angle > 0 ? "right" : "left"} ${Math.abs(angle)}°`);
  };

  const handleTilt = async (angle: number) => {
    const newTilt = Math.max(-90, Math.min(90, tilt + angle));
    setTilt(newTilt);
    await sendCommand({ command: "tilt", params: { angle: newTilt } }, `Tilt ${angle > 0 ? "up" : "down"} ${Math.abs(angle)}°`);
  };

  const handleZoom = async (delta: number) => {
    const newZoom = Math.max(1, Math.min(10, zoom + delta));
    setZoom(newZoom);
    await sendCommand({ command: "zoom", params: { zoom: newZoom } }, `Zoom ${delta > 0 ? "in" : "out"} to ${newZoom}x`);
  };

  const handleReset = async () => {
    setPan(0);
    setTilt(0);
    setZoom(1.0);
    await sendCommand({ command: "reset" }, "Reset to home position");
  };

  // Recording Controls
  const handleRecording = async () => {
    if (recording) {
      await sendCommand({ command: "stop_recording" }, "Stop recording");
      setRecording(false);
    } else {
      await sendCommand({ command: "start_recording" }, "Start recording");
      setRecording(true);
    }
  };

  const handleSnapshot = async () => {
    await sendCommand({ command: "snapshot" }, "Capture snapshot");
  };

  // Preset Positions
  const handlePreset = async (presetId: number) => {
    setPreset(presetId);
    await sendCommand({ command: "preset", params: { presetId } }, `Move to preset ${presetId}`);
  };

  return (
    <div className="space-y-4">
      {/* Live View */}
      <div className="aspect-video w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--background)]">
        <div className="relative flex h-full items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800">
          <div className="text-center">
            <Camera className="mx-auto h-12 w-12 text-[var(--muted)]" />
            <p className="mt-2 text-sm text-[var(--muted)]">RTSP Stream</p>
            <p className="mt-1 text-xs text-[var(--muted)]">{device.name}</p>
          </div>
          
          {/* Overlay Controls */}
          <div className="absolute bottom-4 left-4 flex gap-2">
            <div className="rounded-lg bg-black/80 px-3 py-1 text-xs font-bold text-white backdrop-blur">
              Pan: {pan}° | Tilt: {tilt}° | Zoom: {zoom.toFixed(1)}x
            </div>
            {recording && (
              <div className="flex items-center gap-1 rounded-lg bg-rose-500 px-3 py-1 text-xs font-bold text-white">
                <div className="h-2 w-2 animate-pulse rounded-full bg-white" />
                REC
              </div>
            )}
          </div>
        </div>
      </div>

      {/* PTZ Controls */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[var(--muted)]">Pan-Tilt-Zoom Controls</p>
        
        <div className="grid grid-cols-3 gap-4">
          {/* Pan/Tilt Joystick */}
          <div className="col-span-2">
            <div className="grid grid-cols-3 gap-2">
              <div />
              <button
                onClick={() => handleTilt(10)}
                disabled={loading}
                className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 hover:bg-[var(--primary)]/10 active:scale-95 disabled:opacity-50"
              >
                <ArrowUp className="mx-auto h-5 w-5" />
              </button>
              <div />
              
              <button
                onClick={() => handlePan(-10)}
                disabled={loading}
                className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 hover:bg-[var(--primary)]/10 active:scale-95 disabled:opacity-50"
              >
                <ArrowLeft className="mx-auto h-5 w-5" />
              </button>
              <button
                onClick={handleReset}
                disabled={loading}
                className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 hover:bg-emerald-500/10 active:scale-95 disabled:opacity-50"
              >
                <RotateCcw className="mx-auto h-5 w-5 text-emerald-400" />
              </button>
              <button
                onClick={() => handlePan(10)}
                disabled={loading}
                className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 hover:bg-[var(--primary)]/10 active:scale-95 disabled:opacity-50"
              >
                <ArrowRight className="mx-auto h-5 w-5" />
              </button>
              
              <div />
              <button
                onClick={() => handleTilt(-10)}
                disabled={loading}
                className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 hover:bg-[var(--primary)]/10 active:scale-95 disabled:opacity-50"
              >
                <ArrowDown className="mx-auto h-5 w-5" />
              </button>
              <div />
            </div>
          </div>

          {/* Zoom Controls */}
          <div className="flex flex-col gap-2">
            <button
              onClick={() => handleZoom(0.5)}
              disabled={loading || zoom >= 10}
              className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 hover:bg-[var(--primary)]/10 active:scale-95 disabled:opacity-50"
            >
              <ZoomIn className="mx-auto h-5 w-5" />
            </button>
            <button
              onClick={() => handleZoom(-0.5)}
              disabled={loading || zoom <= 1}
              className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 hover:bg-[var(--primary)]/10 active:scale-95 disabled:opacity-50"
            >
              <ZoomOut className="mx-auto h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Recording & Snapshot */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[var(--muted)]">Recording Controls</p>
        <div className="flex gap-2">
          <button
            onClick={handleRecording}
            disabled={loading}
            className={clsx(
              "flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-3 font-bold transition-all active:scale-95 disabled:opacity-50",
              recording
                ? "border border-rose-500 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"
                : "border border-emerald-500 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
            )}
          >
            {recording ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {recording ? "Stop Recording" : "Start Recording"}
          </button>
          <button
            onClick={handleSnapshot}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 font-bold hover:border-[var(--primary)] active:scale-95 disabled:opacity-50"
          >
            <ImageIcon className="h-4 w-4" />
            Snapshot
          </button>
        </div>
      </div>

      {/* Preset Positions */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[var(--muted)]">Preset Positions</p>
        <div className="grid grid-cols-4 gap-2">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
            <button
              key={num}
              onClick={() => handlePreset(num)}
              disabled={loading}
              className={clsx(
                "rounded-lg border px-4 py-2 text-sm font-bold transition-all active:scale-95 disabled:opacity-50",
                preset === num
                  ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]"
                  : "border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] hover:border-[var(--primary)]"
              )}
            >
              {num}
            </button>
          ))}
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
