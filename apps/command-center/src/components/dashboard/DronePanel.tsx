"use client";

import React, { useEffect, useState, useMemo } from "react";
import clsx from "clsx";
import {
  Activity,
  AlertTriangle,
  Battery,
  BatteryLow,
  BatteryMedium,
  BrainCircuit,
  CheckCircle2,
  ChevronRight,
  Cpu,
  Flag,
  Home,
  MapPin,
  Navigation,
  Radio,
  RotateCcw,
  Send,
  Shield,
  Thermometer,
  Wind,
  X,
  Zap,
} from "lucide-react";
import { useDevices } from "@/context/DeviceContext";
import type { Device } from "@/context/DeviceContext";

// ── Telemetry ─────────────────────────────────────────────────────────────────

interface DroneTelemetry {
  id: string;
  altitude: number;
  speed: number;
  heading: number;
  signal: number;
  temperature: number;
  windSpeed: number;
  flightTime: number;
  distanceTravelled: number;
  mission: string;
  eta: string;
}

const MISSIONS: Record<string, string> = {
  "drn-001": "Traffic Surveillance — Broadway",
  "drn-002": "Incident Response — FDR Drive",
  "drn-003": "Maintenance Hold",
  "drn-011": "Harbor Patrol — Boston",
  "drn-021": "Logistics Escort — O'Hare",
  "drn-031": "Emergency Recon — Seattle Grid",
};

const ETAS: Record<string, string> = {
  "drn-001": "14 min",
  "drn-002": "6 min",
  "drn-003": "—",
  "drn-011": "22 min",
  "drn-021": "9 min",
  "drn-031": "31 min",
};

function seedTelemetry(drone: Device): DroneTelemetry {
  const on = drone.status === "active";
  return {
    id: drone.id,
    altitude:          on ? 80  + Math.random() * 120 : 0,
    speed:             on ? 30  + Math.random() * 50  : 0,
    heading:           Math.random() * 360,
    signal:            on ? 70  + Math.random() * 30  : 0,
    temperature:       on ? 42  + Math.random() * 18  : 22,
    windSpeed:         8  + Math.random() * 14,
    flightTime:        on ? 12  + Math.random() * 40  : 0,
    distanceTravelled: on ? 2.4 + Math.random() * 8   : 0,
    mission: MISSIONS[drone.id] ?? "Standby",
    eta:     ETAS[drone.id]     ?? "—",
  };
}

// ── Colour helpers ────────────────────────────────────────────────────────────

function batteryColor(p: number) {
  return p > 60 ? "text-emerald-400" : p > 30 ? "text-amber-400" : "text-rose-400";
}
function batteryBg(p: number) {
  return p > 60 ? "bg-emerald-400" : p > 30 ? "bg-amber-400" : "bg-rose-400";
}

function BatteryIcon({ pct }: { pct: number }) {
  const cls = clsx("h-4 w-4", batteryColor(pct));
  if (pct > 60) return <Battery className={cls} />;
  if (pct > 30) return <BatteryMedium className={cls} />;
  return <BatteryLow className={cls} />;
}

// ── Signal bars ───────────────────────────────────────────────────────────────

function SignalBars({ strength }: { strength: number }) {
  return (
    <div className="flex items-end gap-0.5">
      {[25, 50, 75, 100].map((t, i) => (
        <div
          key={i}
          className={clsx("w-1 rounded-sm", strength >= t ? "bg-emerald-400" : "bg-slate-700")}
          style={{ height: `${6 + i * 3}px` }}
        />
      ))}
    </div>
  );
}

// ── Compass rose ──────────────────────────────────────────────────────────────

function CompassRose({ heading }: { heading: number }) {
  return (
    <div className="relative flex h-10 w-10 items-center justify-center">
      <div className="absolute inset-0 rounded-full border border-slate-700 bg-slate-900" />
      <div
        className="absolute w-0.5 rounded-full bg-cyan-400"
        style={{
          height: "14px",
          bottom: "50%",
          left: "calc(50% - 1px)",
          transformOrigin: "bottom center",
          transform: `rotate(${heading}deg)`,
        }}
      />
      <div className="h-1.5 w-1.5 rounded-full bg-white/60" />
      {(["N","E","S","W"] as const).map((d, i) => (
        <span
          key={d}
          className="absolute text-[7px] font-black text-slate-500"
          style={{
            top:    i === 0 ? 1 : i === 2 ? "auto" : "50%",
            bottom: i === 2 ? 1 : "auto",
            left:   i === 3 ? 1 : i === 1 ? "auto" : "50%",
            right:  i === 1 ? 1 : "auto",
            transform: (i === 0 || i === 2) ? "translateX(-50%)" : "translateY(-50%)",
          }}
        >
          {d}
        </span>
      ))}
    </div>
  );
}

// ── Stat pill ─────────────────────────────────────────────────────────────────

function StatPill({
  icon: Icon, label, value, unit, color = "text-slate-300",
}: {
  icon: React.ElementType; label: string; value: string | number; unit?: string; color?: string;
}) {
  return (
    <div className="flex flex-col gap-0.5 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2">
      <div className="flex items-center gap-1.5">
        <Icon className={clsx("h-3 w-3", color)} />
        <span className="text-[9px] font-bold uppercase tracking-widest text-[var(--muted)]">{label}</span>
      </div>
      <p className={clsx("text-sm font-black", color)}>
        {value}<span className="ml-0.5 text-[10px] font-normal text-[var(--muted)]">{unit}</span>
      </p>
    </div>
  );
}

// ── Drone card ────────────────────────────────────────────────────────────────

function DroneCard({
  drone, telemetry, selected, onSelect,
}: {
  drone: Device; telemetry: DroneTelemetry; selected: boolean; onSelect: () => void;
}) {
  const isActive = drone.status === "active";
  const isMaint  = drone.status === "maintenance";
  const battery  = drone.battery ?? 0;

  return (
    <button
      onClick={onSelect}
      className={clsx(
        "group w-full rounded-2xl border text-left transition-all duration-200",
        selected
          ? "border-[var(--primary)] bg-[var(--primary)]/5 shadow-[0_0_24px_rgba(0,123,255,0.15)]"
          : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]/40 hover:shadow-lg"
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 p-4 pb-3">
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--background)]">
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-blue-400" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="2.5" />
              <path d="M5 5l3 3M19 5l-3 3M5 19l3-3M19 19l-3-3" stroke="#60a5fa" strokeWidth="1.8" strokeLinecap="round" fill="none" />
              <circle cx="4" cy="4" r="2" /><circle cx="20" cy="4" r="2" />
              <circle cx="4" cy="20" r="2" /><circle cx="20" cy="20" r="2" />
            </svg>
            {isActive && (
              <span className="absolute -right-1 -top-1 flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-400" />
              </span>
            )}
          </div>
          <div>
            <p className="text-sm font-black text-[var(--foreground)]">{drone.name}</p>
            <p className="text-[10px] text-[var(--muted)]">{drone.id.toUpperCase()}</p>
          </div>
        </div>
        <span className={clsx(
          "rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-wider",
          isActive ? "bg-emerald-500/10 text-emerald-400" :
          isMaint  ? "bg-amber-500/10 text-amber-400"     :
                     "bg-slate-500/10 text-slate-500"
        )}>
          {drone.status}
        </span>
      </div>

      {/* Battery */}
      <div className="px-4 pb-3">
        <div className="mb-1 flex items-center justify-between">
          <div className="flex items-center gap-1">
            <BatteryIcon pct={battery} />
            <span className={clsx("text-xs font-bold", batteryColor(battery))}>{battery}%</span>
          </div>
          <span className="text-[10px] text-[var(--muted)]">
            {isActive ? `~${Math.round(battery * 0.6)} min left` : "—"}
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--background)]">
          <div className={clsx("h-full rounded-full transition-all duration-700", batteryBg(battery))} style={{ width: `${battery}%` }} />
        </div>
      </div>

      {/* Mission */}
      <div className="border-t border-[var(--border)] px-4 py-2">
        <p className="truncate text-[10px] text-[var(--muted)]">
          <span className="font-bold text-[var(--foreground)]">Mission: </span>{telemetry.mission}
        </p>
      </div>

      {/* Telemetry grid */}
      {isActive ? (
        <div className="grid grid-cols-2 gap-2 p-4 pt-3">
          <StatPill icon={Navigation}  label="Altitude" value={Math.round(telemetry.altitude)}    unit="m"    color="text-cyan-400" />
          <StatPill icon={Zap}         label="Speed"    value={Math.round(telemetry.speed)}       unit="km/h" color="text-blue-400" />
          <StatPill icon={Thermometer} label="Motor"    value={Math.round(telemetry.temperature)} unit="°C"   color={telemetry.temperature > 55 ? "text-rose-400" : "text-slate-300"} />
          <StatPill icon={Wind}        label="Wind"     value={Math.round(telemetry.windSpeed)}   unit="km/h" color="text-slate-300" />
        </div>
      ) : (
        <div className="px-4 pb-4 pt-2 text-center text-[10px] text-[var(--muted)]">
          {isMaint ? "Undergoing scheduled maintenance" : "Drone offline — no telemetry"}
        </div>
      )}

      {/* Footer */}
      {isActive && (
        <div className="flex items-center justify-between border-t border-[var(--border)] px-4 py-3">
          <div className="flex items-center gap-2">
            <CompassRose heading={telemetry.heading} />
            <div>
              <p className="text-[9px] text-[var(--muted)]">Heading</p>
              <p className="text-xs font-bold text-[var(--foreground)]">{Math.round(telemetry.heading)}°</p>
            </div>
          </div>
          <div className="flex flex-col items-center gap-1">
            <SignalBars strength={telemetry.signal} />
            <p className="text-[9px] text-[var(--muted)]">{Math.round(telemetry.signal)}% link</p>
          </div>
          <div className="text-right">
            <p className="text-[9px] text-[var(--muted)]">Flight time</p>
            <p className="text-xs font-bold text-[var(--foreground)]">{Math.round(telemetry.flightTime)} min</p>
            <p className="text-[9px] text-[var(--muted)]">{telemetry.distanceTravelled.toFixed(1)} km</p>
          </div>
        </div>
      )}
    </button>
  );
}

// ── Phase 2: Mission data ─────────────────────────────────────────────────────

type MissionStatus = "active" | "pending" | "complete" | "aborted";
type CommandAction = "dispatch" | "recall" | "rtb" | "hold" | "emergency";

interface Waypoint {
  id: string;
  label: string;
  lat: number;
  lng: number;
  reached: boolean;
  eta: string;
}

interface Mission {
  droneId: string;
  title: string;
  type: "surveillance" | "response" | "escort" | "patrol" | "recon";
  status: MissionStatus;
  priority: "low" | "medium" | "high" | "critical";
  startTime: string;
  waypoints: Waypoint[];
  progress: number; // 0–100
  assignedBy: string;
  notes: string;
}

const INITIAL_MISSIONS: Mission[] = [
  {
    droneId: "drn-001", title: "Broadway Traffic Surveillance", type: "surveillance",
    status: "active", priority: "high", startTime: "08:14", progress: 62, assignedBy: "AI Orchestrator",
    notes: "Monitor congestion at Broadway & 42nd. Report vehicle density every 90s.",
    waypoints: [
      { id: "wp1", label: "Times Square",      lat: 40.7580, lng: -73.9855, reached: true,  eta: "Done"   },
      { id: "wp2", label: "Broadway & 42nd",   lat: 40.7549, lng: -73.9840, reached: true,  eta: "Done"   },
      { id: "wp3", label: "Herald Square",     lat: 40.7484, lng: -73.9878, reached: false, eta: "4 min"  },
      { id: "wp4", label: "Return to Base",    lat: 40.7128, lng: -74.0060, reached: false, eta: "14 min" },
    ],
  },
  {
    droneId: "drn-002", title: "FDR Drive Incident Response", type: "response",
    status: "active", priority: "critical", startTime: "09:02", progress: 38, assignedBy: "Operator — J. Walsh",
    notes: "Multi-vehicle incident at FDR & 34th. Provide aerial overview for emergency routing.",
    waypoints: [
      { id: "wp1", label: "Dispatch Point",    lat: 40.7489, lng: -73.9680, reached: true,  eta: "Done"  },
      { id: "wp2", label: "FDR & 34th St",     lat: 40.7440, lng: -73.9712, reached: false, eta: "2 min" },
      { id: "wp3", label: "Incident Perimeter",lat: 40.7420, lng: -73.9700, reached: false, eta: "6 min" },
    ],
  },
  {
    droneId: "drn-003", title: "Scheduled Maintenance", type: "patrol",
    status: "aborted", priority: "low", startTime: "07:30", progress: 0, assignedBy: "System",
    notes: "Battery below threshold. Grounded pending maintenance crew.",
    waypoints: [],
  },
  {
    droneId: "drn-011", title: "Harbor Patrol — Boston", type: "patrol",
    status: "active", priority: "medium", startTime: "08:45", progress: 51, assignedBy: "AI Orchestrator",
    notes: "Routine harbor perimeter sweep. Flag any unauthorized vessel activity.",
    waypoints: [
      { id: "wp1", label: "Harbor North",      lat: 42.3601, lng: -71.0589, reached: true,  eta: "Done"   },
      { id: "wp2", label: "Harbor East Gate",  lat: 42.3554, lng: -71.0501, reached: true,  eta: "Done"   },
      { id: "wp3", label: "Harbor South",      lat: 42.3480, lng: -71.0550, reached: false, eta: "8 min"  },
      { id: "wp4", label: "Return to Base",    lat: 42.3601, lng: -71.0589, reached: false, eta: "22 min" },
    ],
  },
  {
    droneId: "drn-021", title: "O'Hare Logistics Escort", type: "escort",
    status: "active", priority: "medium", startTime: "09:15", progress: 29, assignedBy: "Operator — R. Chen",
    notes: "Escort high-value cargo convoy from O'Hare Gate 7 to I-90 on-ramp.",
    waypoints: [
      { id: "wp1", label: "O'Hare Gate 7",     lat: 41.9742, lng: -87.9073, reached: true,  eta: "Done"  },
      { id: "wp2", label: "Cargo Route Alpha", lat: 41.9200, lng: -87.8000, reached: false, eta: "5 min" },
      { id: "wp3", label: "I-90 On-ramp",      lat: 41.8500, lng: -87.7500, reached: false, eta: "9 min" },
    ],
  },
  {
    droneId: "drn-031", title: "Seattle Grid Emergency Recon", type: "recon",
    status: "pending", priority: "critical", startTime: "—", progress: 0, assignedBy: "Super Admin",
    notes: "Downtown Grid Node 42 offline. Recon required before ground crew dispatch.",
    waypoints: [
      { id: "wp1", label: "Launch Point",      lat: 47.6062, lng: -122.3321, reached: false, eta: "Pending" },
      { id: "wp2", label: "Grid Node 42",      lat: 47.6097, lng: -122.3331, reached: false, eta: "Pending" },
      { id: "wp3", label: "Perimeter Sweep",   lat: 47.6120, lng: -122.3300, reached: false, eta: "Pending" },
    ],
  },
];

const MISSION_TYPE_COLOR: Record<Mission["type"], string> = {
  surveillance: "text-blue-400 bg-blue-500/10 border-blue-500/20",
  response:     "text-rose-400 bg-rose-500/10 border-rose-500/20",
  escort:       "text-amber-400 bg-amber-500/10 border-amber-500/20",
  patrol:       "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  recon:        "text-purple-400 bg-purple-500/10 border-purple-500/20",
};

const PRIORITY_COLOR: Record<Mission["priority"], string> = {
  low:      "text-slate-400",
  medium:   "text-blue-400",
  high:     "text-amber-400",
  critical: "text-rose-400",
};

const STATUS_COLOR: Record<MissionStatus, string> = {
  active:   "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  pending:  "bg-blue-500/10 text-blue-400 border-blue-500/20",
  complete: "bg-slate-500/10 text-slate-400 border-slate-500/20",
  aborted:  "bg-rose-500/10 text-rose-400 border-rose-500/20",
};

// ── Command button ────────────────────────────────────────────────────────────

function CmdButton({
  icon: Icon, label, onClick, variant = "default", disabled = false,
}: {
  icon: React.ElementType; label: string; onClick: () => void;
  variant?: "default" | "danger" | "success" | "warning"; disabled?: boolean;
}) {
  const colors = {
    default: "border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] hover:border-[var(--primary)] hover:text-[var(--primary)]",
    danger:  "border-rose-500/30 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20",
    success: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20",
    warning: "border-amber-500/30 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20",
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={clsx(
        "flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-all active:scale-95",
        colors[variant],
        disabled && "cursor-not-allowed opacity-40"
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}

// ── Mission control panel ─────────────────────────────────────────────────────

function MissionControl({
  drone, mission: initialMission, onCommand,
}: {
  drone: Device; mission: Mission; onCommand?: (command: any) => Promise<void>;
}) {
  const [mission, setMission] = useState<Mission>(initialMission);
  const [log, setLog] = useState<{ time: string; msg: string; type: "info" | "warn" | "success" | "danger" }[]>([
    { time: initialMission.startTime, msg: `Mission "${initialMission.title}" initialised`, type: "info" },
  ]);
  const [confirmCmd, setConfirmCmd] = useState<CommandAction | null>(null);
  const [loading, setLoading] = useState(false);

  const pushLog = (msg: string, type: typeof log[0]["type"] = "info") => {
    const time = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    setLog(prev => [{ time, msg, type }, ...prev].slice(0, 20));
  };

  const execCommand = async (action: CommandAction) => {
    setConfirmCmd(null);
    setLoading(true);

    try {
      // Build real command for IoT Manager
      let command: any = { command: action, params: {} };

      switch (action) {
        case "dispatch":
          command = { command: "takeoff", params: { altitude: 50 } };
          setMission(m => ({ ...m, status: "active", startTime: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }) }));
          pushLog(`${drone.name} dispatched on mission`, "success");
          break;
        case "recall":
          command = { command: "hold", params: {} };
          setMission(m => ({ ...m, status: "pending" }));
          pushLog(`${drone.name} recalled — mission paused`, "warn");
          break;
        case "rtb":
          command = { command: "rtb", params: {} };
          setMission(m => ({ ...m, status: "complete", progress: 100 }));
          pushLog(`${drone.name} returning to base`, "success");
          break;
        case "hold":
          command = { command: "hold", params: {} };
          pushLog(`${drone.name} holding position`, "warn");
          break;
        case "emergency":
          command = { command: "emergency", params: {} };
          setMission(m => ({ ...m, status: "aborted" }));
          pushLog(`⚠ EMERGENCY ABORT — ${drone.name} grounded`, "danger");
          break;
      }

      // Send command to real drone via IoT Manager
      if (onCommand) {
        await onCommand(command);
      }
    } catch (err: any) {
      pushLog(`❌ Command failed: ${err.message}`, "danger");
    } finally {
      setLoading(false);
    }
  };

  const isActive  = drone.status === "active";
  const canDispatch = mission.status === "pending";
  const canControl  = mission.status === "active";

  return (
    <div className="space-y-4">
      {/* Mission header */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className={clsx("rounded-full border px-2 py-0.5 text-[10px] font-black uppercase tracking-wider", STATUS_COLOR[mission.status])}>
              {mission.status}
            </span>
            <span className={clsx("rounded-full border px-2 py-0.5 text-[10px] font-bold capitalize", MISSION_TYPE_COLOR[mission.type])}>
              {mission.type}
            </span>
            <span className={clsx("text-[10px] font-bold uppercase", PRIORITY_COLOR[mission.priority])}>
              ● {mission.priority} priority
            </span>
          </div>
          <p className="text-sm font-bold text-[var(--foreground)]">{mission.title}</p>
          <p className="text-[11px] text-[var(--muted)]">{mission.notes}</p>
          <p className="text-[10px] text-[var(--muted)]">
            Assigned by <span className="font-bold text-[var(--foreground)]">{mission.assignedBy}</span>
            {mission.startTime !== "—" && <> · Started {mission.startTime}</>}
          </p>
        </div>

        {/* Progress ring */}
        <div className="flex shrink-0 flex-col items-center gap-1">
          <div className="relative h-14 w-14">
            <svg className="h-14 w-14 -rotate-90" viewBox="0 0 56 56">
              <circle cx="28" cy="28" r="22" fill="none" stroke="var(--border)" strokeWidth="4" />
              <circle
                cx="28" cy="28" r="22" fill="none"
                stroke={mission.status === "active" ? "#10b981" : mission.status === "aborted" ? "#ef4444" : "#3b82f6"}
                strokeWidth="4" strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 22}`}
                strokeDashoffset={`${2 * Math.PI * 22 * (1 - mission.progress / 100)}`}
                className="transition-all duration-700"
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-xs font-black text-[var(--foreground)]">
              {mission.progress}%
            </span>
          </div>
          <p className="text-[9px] uppercase tracking-widest text-[var(--muted)]">Progress</p>
        </div>
      </div>

      {/* Waypoints */}
      {mission.waypoints.length > 0 && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-[var(--muted)]">
            Waypoints · {mission.waypoints.filter(w => w.reached).length}/{mission.waypoints.length} reached
          </p>
          <div className="space-y-0">
            {mission.waypoints.map((wp, i) => (
              <div key={wp.id} className="flex items-start gap-3">
                {/* Connector line */}
                <div className="flex flex-col items-center">
                  <div className={clsx(
                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-[9px] font-black",
                    wp.reached
                      ? "border-emerald-400 bg-emerald-400/10 text-emerald-400"
                      : i === mission.waypoints.findIndex(w => !w.reached)
                        ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]"
                        : "border-[var(--border)] bg-[var(--background)] text-[var(--muted)]"
                  )}>
                    {wp.reached ? <CheckCircle2 className="h-3 w-3" /> : i + 1}
                  </div>
                  {i < mission.waypoints.length - 1 && (
                    <div className={clsx("my-0.5 w-0.5 flex-1", wp.reached ? "bg-emerald-400/40" : "bg-[var(--border)]")} style={{ height: 16 }} />
                  )}
                </div>
                <div className="flex flex-1 items-center justify-between pb-2">
                  <div>
                    <p className={clsx("text-xs font-bold", wp.reached ? "text-[var(--muted)] line-through" : "text-[var(--foreground)]")}>
                      {wp.label}
                    </p>
                    <p className="text-[10px] text-[var(--muted)]">{wp.lat.toFixed(4)}, {wp.lng.toFixed(4)}</p>
                  </div>
                  <span className={clsx(
                    "rounded-full px-2 py-0.5 text-[9px] font-bold",
                    wp.reached ? "bg-emerald-500/10 text-emerald-400" : "bg-[var(--border)] text-[var(--muted)]"
                  )}>
                    {wp.reached ? "✓ Done" : wp.eta}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Command buttons */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4">
        <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-[var(--muted)]">Dispatch Commands</p>
        <div className="flex flex-wrap gap-2">
          <CmdButton icon={Send}      label="Dispatch"  onClick={() => setConfirmCmd("dispatch")} variant="success" disabled={!canDispatch || loading} />
          <CmdButton icon={RotateCcw} label="Recall"    onClick={() => setConfirmCmd("recall")}   variant="warning" disabled={!canControl || loading} />
          <CmdButton icon={Home}      label="RTB"       onClick={() => setConfirmCmd("rtb")}      variant="default" disabled={!isActive || loading}   />
          <CmdButton icon={Flag}      label="Hold"      onClick={() => setConfirmCmd("hold")}     variant="warning" disabled={!canControl || loading} />
          <CmdButton icon={Shield}    label="Emergency Abort" onClick={() => setConfirmCmd("emergency")} variant="danger" disabled={!isActive || loading} />
        </div>
        {loading && (
          <p className="mt-2 text-xs text-[var(--primary)]">⏳ Sending command to drone...</p>
        )}
      </div>

      {/* Confirm dialog */}
      {confirmCmd && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-4">
          <p className="mb-3 text-sm font-bold text-[var(--foreground)]">
            Confirm: <span className="capitalize text-rose-400">{confirmCmd}</span> {drone.name}?
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => execCommand(confirmCmd)}
              className="rounded-xl bg-rose-500 px-4 py-2 text-xs font-bold text-white hover:bg-rose-600"
            >
              Confirm
            </button>
            <button
              onClick={() => setConfirmCmd(null)}
              className="rounded-xl border border-[var(--border)] px-4 py-2 text-xs font-bold text-[var(--foreground)] hover:border-[var(--primary)]"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Command log */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4">
        <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-[var(--muted)]">Command Log</p>
        <div className="space-y-1.5 max-h-36 overflow-y-auto">
          {log.map((entry, i) => (
            <div key={i} className="flex items-start gap-2">
              <span className="shrink-0 font-mono text-[9px] text-[var(--muted)]">{entry.time}</span>
              <span className={clsx("text-[11px]",
                entry.type === "success" ? "text-emerald-400" :
                entry.type === "warn"    ? "text-amber-400"   :
                entry.type === "danger"  ? "text-rose-400"    : "text-[var(--foreground)]"
              )}>
                {entry.msg}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Fleet stats bar ───────────────────────────────────────────────────────────

function FleetStats({ drones }: { drones: Device[] }) {
  const active  = drones.filter(d => d.status === "active").length;
  const maint   = drones.filter(d => d.status === "maintenance").length;
  const offline = drones.filter(d => d.status === "offline").length;
  const avgBat  = Math.round(
    drones.filter(d => d.battery !== undefined).reduce((s, d) => s + (d.battery ?? 0), 0) /
    Math.max(1, drones.filter(d => d.battery !== undefined).length)
  );
  const stats = [
    { label: "Airborne",    value: active,       color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" },
    { label: "Maintenance", value: maint,        color: "text-amber-400",   bg: "bg-amber-500/10 border-amber-500/20"     },
    { label: "Offline",     value: offline,      color: "text-slate-400",   bg: "bg-slate-500/10 border-slate-500/20"     },
    { label: "Avg Battery", value: `${avgBat}%`, color: batteryColor(avgBat), bg: "bg-blue-500/10 border-blue-500/20"     },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map(s => (
        <div key={s.label} className={clsx("rounded-xl border px-4 py-3", s.bg)}>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted)]">{s.label}</p>
          <p className={clsx("mt-1 text-2xl font-black", s.color)}>{s.value}</p>
        </div>
      ))}
    </div>
  );
}

// ── Phase 3: Live feed simulation ────────────────────────────────────────────

interface DroneDetection {
  id: string;
  type: "vehicle" | "person" | "obstacle" | "signal";
  confidence: number;
  bbox: { x: number; y: number; w: number; h: number };
  label: string;
}

function DroneFeedViewer({ drone }: { drone: Device }) {
  const [detections, setDetections] = useState<DroneDetection[]>([]);
  const [frameCount, setFrameCount] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setFrameCount(f => f + 1);
      // Simulate AI detections
      const numDetections = Math.floor(Math.random() * 5);
      const newDetections: DroneDetection[] = [];
      for (let i = 0; i < numDetections; i++) {
        newDetections.push({
          id: `det-${Date.now()}-${i}`,
          type: (["vehicle", "person", "obstacle", "signal"] as const)[Math.floor(Math.random() * 4)],
          confidence: 75 + Math.random() * 24,
          bbox: {
            x: Math.random() * 70 + 5,
            y: Math.random() * 60 + 10,
            w: 10 + Math.random() * 15,
            h: 10 + Math.random() * 15,
          },
          label: ["Car", "Pedestrian", "Traffic Cone", "WiFi Signal", "Truck", "Cyclist"][Math.floor(Math.random() * 6)],
        });
      }
      setDetections(newDetections);
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  const detectionColor = (type: DroneDetection["type"]) => {
    switch (type) {
      case "vehicle": return "#3b82f6";
      case "person": return "#10b981";
      case "obstacle": return "#f59e0b";
      case "signal": return "#a855f7";
    }
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--background)]">
      {/* Simulated camera feed */}
      <div className="relative aspect-video w-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        {/* Simulated aerial view */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxkZWZzPjxwYXR0ZXJuIGlkPSJncmlkIiB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHBhdHRlcm5Vbml0cz0idXNlclNwYWNlT25Vc2UiPjxwYXRoIGQ9Ik0gNDAgMCBMIDAgMCAwIDQwIiBmaWxsPSJub25lIiBzdHJva2U9InJnYmEoMjU1LDI1NSwyNTUsMC4wNSkiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-40" />
        
        {/* AI detection overlays */}
        {detections.map(det => (
          <div
            key={det.id}
            className="absolute animate-pulse"
            style={{
              left: `${det.bbox.x}%`,
              top: `${det.bbox.y}%`,
              width: `${det.bbox.w}%`,
              height: `${det.bbox.h}%`,
              border: `2px solid ${detectionColor(det.type)}`,
              borderRadius: 4,
              boxShadow: `0 0 12px ${detectionColor(det.type)}80`,
            }}
          >
            <span
              className="absolute -top-6 left-0 rounded px-1.5 py-0.5 text-[10px] font-bold text-white"
              style={{ background: detectionColor(det.type) }}
            >
              {det.label} {Math.round(det.confidence)}%
            </span>
          </div>
        ))}

        {/* Crosshair HUD */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative h-16 w-16">
            <div className="absolute inset-0 border-2 border-cyan-400 opacity-40" />
            <div className="absolute left-1/2 top-0 h-4 w-0.5 -translate-x-1/2 bg-cyan-400" />
            <div className="absolute bottom-0 left-1/2 h-4 w-0.5 -translate-x-1/2 bg-cyan-400" />
            <div className="absolute left-0 top-1/2 h-0.5 w-4 -translate-y-1/2 bg-cyan-400" />
            <div className="absolute right-0 top-1/2 h-0.5 w-4 -translate-y-1/2 bg-cyan-400" />
          </div>
        </div>

        {/* Top HUD bar */}
        <div className="absolute top-0 left-0 right-0 flex items-center justify-between bg-gradient-to-b from-black/80 to-transparent p-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-rose-500" />
            <span className="font-mono text-xs font-bold text-white">REC {Math.floor(frameCount / 30)}:{(frameCount % 30).toString().padStart(2, "0")}</span>
          </div>
          <span className="font-mono text-xs text-white/80">{drone.name} · {drone.id.toUpperCase()}</span>
        </div>

        {/* Bottom telemetry bar */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent px-3 py-2">
          <div className="flex items-center justify-between text-[10px] font-bold text-white/90">
            <span>GPS: {drone.coordinates[0].toFixed(4)}, {drone.coordinates[1].toFixed(4)}</span>
            <span>AI: {detections.length} objects tracked</span>
            <span>LINK: {Math.round(70 + Math.random() * 30)}%</span>
          </div>
        </div>
      </div>

      {/* Detection legend */}
      <div className="border-t border-[var(--border)] p-3">
        <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-[var(--muted)]">AI Detection Engine</p>
        <div className="flex flex-wrap gap-2">
          {(["vehicle", "person", "obstacle", "signal"] as const).map(type => (
            <div key={type} className="flex items-center gap-1.5">
              <div className="h-2.5 w-2.5 rounded-full" style={{ background: detectionColor(type) }} />
              <span className="text-xs capitalize text-[var(--foreground)]">{type}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Phase 4: Flight path & analytics ─────────────────────────────────────────

interface FlightPathPoint {
  lat: number;
  lng: number;
  timestamp: string;
  altitude: number;
}

interface MissionHistoryEntry {
  id: string;
  droneId: string;
  title: string;
  date: string;
  duration: string;
  outcome: "success" | "aborted" | "partial";
  distance: number;
}

const SUGGESTED_ROUTES = [
  { id: "rt-001", name: "Harbor Perimeter Sweep", priority: "high", confidence: 94, reason: "High vessel activity detected", distance: 8.2 },
  { id: "rt-002", name: "Downtown Grid Survey", priority: "medium", confidence: 87, reason: "Traffic congestion anomaly", distance: 5.7 },
  { id: "rt-003", name: "Airport Corridor Monitor", priority: "low", confidence: 76, reason: "Routine patrol scheduled", distance: 12.4 },
];

function FlightPathVisualizer({ drone, mission }: { drone: Device; mission: Mission }) {
  const [pathPoints] = useState<FlightPathPoint[]>(() =>
    mission.waypoints.map((wp, i) => ({
      lat: wp.lat,
      lng: wp.lng,
      timestamp: new Date(Date.now() - (mission.waypoints.length - i) * 300000).toLocaleTimeString(),
      altitude: 80 + Math.random() * 120,
    }))
  );

  // SVG dimensions
  const w = 400;
  const h = 300;
  const padding = 40;

  // Calculate bounds
  const lats = pathPoints.map(p => p.lat);
  const lngs = pathPoints.map(p => p.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);

  const scale = (val: number, min: number, max: number, toMin: number, toMax: number) =>
    ((val - min) / (max - min)) * (toMax - toMin) + toMin;

  const svgPoints = pathPoints.map(p => ({
    x: scale(p.lng, minLng, maxLng, padding, w - padding),
    y: scale(p.lat, minLat, maxLat, h - padding, padding),
    ...p,
  }));

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4">
      <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[var(--muted)]">Flight Path Reconstruction</p>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full">
        {/* Grid */}
        <defs>
          <pattern id="grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="var(--border)" strokeWidth="1" opacity="0.3" />
          </pattern>
        </defs>
        <rect width={w} height={h} fill="url(#grid-pattern)" />

        {/* Flight path line */}
        <polyline
          points={svgPoints.map(p => `${p.x},${p.y}`).join(" ")}
          fill="none"
          stroke="#3b82f6"
          strokeWidth="2"
          strokeDasharray="5 3"
          opacity="0.6"
        />

        {/* Waypoint markers */}
        {svgPoints.map((pt, i) => (
          <g key={i}>
            <circle cx={pt.x} cy={pt.y} r="6" fill={i === 0 ? "#10b981" : i === svgPoints.length - 1 ? "#ef4444" : "#3b82f6"} stroke="white" strokeWidth="2" />
            <text x={pt.x} y={pt.y - 12} fontSize="10" fill="var(--foreground)" textAnchor="middle" fontWeight="bold">
              {i + 1}
            </text>
          </g>
        ))}

        {/* Drone current position (midpoint for demo) */}
        <g>
          <circle cx={svgPoints[Math.floor(svgPoints.length / 2)]?.x ?? w / 2} cy={svgPoints[Math.floor(svgPoints.length / 2)]?.y ?? h / 2} r="8" fill="#00E0FF" opacity="0.3">
            <animate attributeName="r" from="8" to="20" dur="2s" repeatCount="indefinite" />
            <animate attributeName="opacity" from="0.6" to="0" dur="2s" repeatCount="indefinite" />
          </circle>
          <circle cx={svgPoints[Math.floor(svgPoints.length / 2)]?.x ?? w / 2} cy={svgPoints[Math.floor(svgPoints.length / 2)]?.y ?? h / 2} r="6" fill="#00E0FF" />
        </g>
      </svg>
    </div>
  );
}

function MissionHistory() {
  const history: MissionHistoryEntry[] = [
    { id: "m-001", droneId: "drn-001", title: "Times Square Traffic Surveillance", date: "2026-05-31", duration: "42 min", outcome: "success", distance: 6.8 },
    { id: "m-002", droneId: "drn-002", title: "FDR Drive Incident Response", date: "2026-05-31", duration: "28 min", outcome: "success", distance: 4.2 },
    { id: "m-003", droneId: "drn-011", title: "Harbor Patrol — Boston", date: "2026-05-30", duration: "51 min", outcome: "success", distance: 9.1 },
    { id: "m-004", droneId: "drn-021", title: "O'Hare Logistics Escort", date: "2026-05-30", duration: "38 min", outcome: "partial", distance: 7.3 },
    { id: "m-005", droneId: "drn-031", title: "Seattle Grid Emergency Recon", date: "2026-05-29", duration: "12 min", outcome: "aborted", distance: 1.9 },
  ];

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--muted)]">Mission History Log</p>
        <span className="text-[10px] text-[var(--muted)]">Last 5 missions</span>
      </div>
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {history.map(entry => (
          <div key={entry.id} className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <p className="text-xs font-bold text-[var(--foreground)]">{entry.title}</p>
                <p className="mt-1 text-[10px] text-[var(--muted)]">{entry.droneId.toUpperCase()} · {entry.date} · {entry.duration}</p>
              </div>
              <span className={clsx(
                "rounded-full px-2 py-0.5 text-[9px] font-bold",
                entry.outcome === "success" ? "bg-emerald-500/10 text-emerald-400" :
                entry.outcome === "partial" ? "bg-amber-500/10 text-amber-400" :
                "bg-rose-500/10 text-rose-400"
              )}>
                {entry.outcome}
              </span>
            </div>
            <div className="mt-2 flex items-center gap-3 text-[10px] text-[var(--muted)]">
              <span>Distance: {entry.distance} km</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AISuggestedRoutes() {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4">
      <div className="mb-3 flex items-center gap-2">
        <BrainCircuit className="h-4 w-4 text-[var(--primary)]" />
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--muted)]">AI-Suggested Patrol Routes</p>
      </div>
      <div className="space-y-2">
        {SUGGESTED_ROUTES.map(route => (
          <div key={route.id} className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-xs font-bold text-[var(--foreground)]">{route.name}</p>
                  <span className={clsx(
                    "rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase",
                    route.priority === "high" ? "bg-rose-500/10 text-rose-400" :
                    route.priority === "medium" ? "bg-amber-500/10 text-amber-400" :
                    "bg-blue-500/10 text-blue-400"
                  )}>
                    {route.priority}
                  </span>
                </div>
                <p className="mt-1 text-[10px] text-[var(--muted)]">{route.reason}</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-bold text-[var(--primary)]">{route.confidence}%</p>
                <p className="text-[9px] text-[var(--muted)]">confidence</p>
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-[10px] text-[var(--muted)]">Distance: {route.distance} km</span>
              <button className="rounded-lg border border-[var(--primary)] bg-[var(--primary)]/10 px-2 py-1 text-[10px] font-bold text-[var(--primary)] hover:bg-[var(--primary)]/20">
                Deploy
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────

export default function DronePanel() {
  const { devices, telemetry: realTelemetry, sendCommand } = useDevices();
  const drones = devices.filter(d => d.type === "drone");

  const [localTelemetry, setLocalTelemetry] = useState<Record<string, DroneTelemetry>>(
    () => Object.fromEntries(drones.map(d => [d.id, seedTelemetry(d)]))
  );
  const [selectedId, setSelectedId] = useState<string>(drones[0]?.id ?? "");
  const [activeTab, setActiveTab] = useState<"mission" | "feed" | "analytics">("mission");
  const [commandStatus, setCommandStatus] = useState<{ droneId: string; message: string; type: "success" | "error" } | null>(null);

  // Merge real telemetry with local simulated telemetry
  const telemetry = useMemo(() => {
    const merged = { ...localTelemetry };
    // Override with real telemetry if available
    Object.keys(realTelemetry).forEach(droneId => {
      if (realTelemetry[droneId]) {
        const real = realTelemetry[droneId];
        merged[droneId] = {
          id: droneId,
          altitude: real.position.altitude,
          speed: real.velocity.speed,
          heading: real.velocity.heading,
          signal: real.sensors.signal,
          temperature: real.battery.temperature,
          windSpeed: merged[droneId]?.windSpeed || 0, // Keep simulated wind
          flightTime: merged[droneId]?.flightTime || 0, // Keep simulated flight time
          distanceTravelled: merged[droneId]?.distanceTravelled || 0, // Keep simulated distance
          mission: MISSIONS[droneId] || "Standby",
          eta: ETAS[droneId] || "—",
        };
      }
    });
    return merged;
  }, [localTelemetry, realTelemetry]);

  // Fallback: Simulate telemetry updates for drones without real data
  useEffect(() => {
    const tick = setInterval(() => {
      setLocalTelemetry(prev => {
        const next = { ...prev };
        drones.forEach(drone => {
          // Only simulate if no real telemetry available
          if (!realTelemetry[drone.id] && drone.status === "active") {
            const t = prev[drone.id];
            if (!t) {
              next[drone.id] = seedTelemetry(drone);
            } else {
              next[drone.id] = {
                ...t,
                altitude:          Math.max(10,  t.altitude  + (Math.random() * 6  - 3)),
                speed:             Math.max(0,   t.speed     + (Math.random() * 8  - 4)),
                heading:           (t.heading   + (Math.random() * 4  - 2) + 360) % 360,
                signal:            Math.min(100, Math.max(0, t.signal + (Math.random() * 4 - 2))),
                temperature:       Math.min(75,  Math.max(30, t.temperature + (Math.random() * 2 - 1))),
                windSpeed:         Math.max(0,   t.windSpeed + (Math.random() * 2  - 1)),
                flightTime:        t.flightTime + 2 / 60,
                distanceTravelled: t.distanceTravelled + (t.speed / 3600) * 2,
              };
            }
          }
        });
        return next;
      });
    }, 2000);
    return () => clearInterval(tick);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drones.length, realTelemetry]);

  const selected    = drones.find(d => d.id === selectedId);
  const selTelemetry = selectedId ? telemetry[selectedId] : null;
  const selectedMission = INITIAL_MISSIONS.find(m => m.droneId === selectedId);

  // Handle real drone commands
  const handleDroneCommand = async (droneId: string, command: any) => {
    try {
      setCommandStatus({ droneId, message: "Sending command...", type: "success" });
      await sendCommand(droneId, command);
      setCommandStatus({ droneId, message: `Command sent: ${command.command}`, type: "success" });
      setTimeout(() => setCommandStatus(null), 3000);
    } catch (err: any) {
      setCommandStatus({ droneId, message: `Failed: ${err.message}`, type: "error" });
      setTimeout(() => setCommandStatus(null), 5000);
    }
  };

  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-xl overflow-hidden">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-[var(--border)] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="flex items-center gap-2 text-lg font-bold text-[var(--foreground)]">
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-blue-400" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="2.5" />
              <path d="M5 5l3 3M19 5l-3 3M5 19l3-3M19 19l-3-3" stroke="#60a5fa" strokeWidth="1.8" strokeLinecap="round" fill="none" />
              <circle cx="4" cy="4" r="2" /><circle cx="20" cy="4" r="2" />
              <circle cx="4" cy="20" r="2" /><circle cx="20" cy="20" r="2" />
            </svg>
            UAV Fleet Command
          </h3>
          <p className="mt-0.5 text-xs text-[var(--muted)]">
            Live telemetry · {drones.filter(d => d.status === "active").length} drones airborne
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-400">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            Telemetry Live
          </span>
          <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs font-bold text-blue-400">
            {drones.length} UAVs registered
          </span>
        </div>
      </div>

      <div className="space-y-5 p-5">
        {/* Fleet stats */}
        <FleetStats drones={drones} />

        {/* Drone cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {drones.map(drone => (
            <DroneCard
              key={drone.id}
              drone={drone}
              telemetry={telemetry[drone.id] ?? seedTelemetry(drone)}
              selected={selectedId === drone.id}
              onSelect={() => setSelectedId(drone.id)}
            />
          ))}
        </div>

        {/* Selected drone extended telemetry */}
        {selected && selTelemetry && selected.status === "active" && (
          <div className="rounded-2xl border border-[var(--primary)]/20 bg-[var(--primary)]/5 p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-bold text-[var(--foreground)]">
                {selected.name} — Extended Telemetry
              </p>
              <span className="text-[10px] text-[var(--muted)]">ETA: {selTelemetry.eta}</span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { icon: Activity,    label: "Altitude AGL", value: Math.round(selTelemetry.altitude),    unit: "m",    color: "text-cyan-400"  },
                { icon: Zap,         label: "Airspeed",     value: Math.round(selTelemetry.speed),       unit: "km/h", color: "text-blue-400"  },
                { icon: Radio,       label: "Link Quality", value: Math.round(selTelemetry.signal),      unit: "%",    color: "text-emerald-400" },
                { icon: Cpu,         label: "Motor Temp",   value: Math.round(selTelemetry.temperature), unit: "°C",   color: "text-amber-400" },
              ].map(s => (
                <div key={s.label} className="rounded-xl bg-[var(--background)] p-3 text-center">
                  <s.icon className={clsx("mx-auto mb-1 h-4 w-4", s.color)} />
                  <p className="text-lg font-black text-[var(--foreground)]">
                    {s.value}<span className="text-xs font-normal text-[var(--muted)]">{s.unit}</span>
                  </p>
                  <p className="text-[9px] uppercase tracking-widest text-[var(--muted)]">{s.label}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-[var(--background)] px-3 py-2">
              <Navigation className="h-3.5 w-3.5 text-[var(--primary)]" />
              <span className="text-xs text-[var(--muted)]">Position:</span>
              <span className="font-mono text-xs font-bold text-[var(--foreground)]">
                {selected.coordinates[0].toFixed(5)}, {selected.coordinates[1].toFixed(5)}
              </span>
              <span className="ml-auto text-[10px] text-[var(--muted)]">
                {selTelemetry.distanceTravelled.toFixed(2)} km travelled
              </span>
            </div>
          </div>
        )}

        {/* Selected drone detailed view with tabs */}
        {selected && selectedMission && (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)]">
            {/* Tab navigation */}
            <div className="flex gap-2 border-b border-[var(--border)] p-3">
              <button
                onClick={() => setActiveTab("mission")}
                className={clsx(
                  "rounded-lg px-4 py-2 text-xs font-bold transition-all",
                  activeTab === "mission"
                    ? "bg-[var(--primary)] text-white"
                    : "bg-[var(--card)] text-[var(--muted)] hover:text-[var(--foreground)]"
                )}
              >
                Mission Control
              </button>
              <button
                onClick={() => setActiveTab("feed")}
                className={clsx(
                  "rounded-lg px-4 py-2 text-xs font-bold transition-all",
                  activeTab === "feed"
                    ? "bg-[var(--primary)] text-white"
                    : "bg-[var(--card)] text-[var(--muted)] hover:text-[var(--foreground)]"
                )}
              >
                Live Feed
              </button>
              <button
                onClick={() => setActiveTab("analytics")}
                className={clsx(
                  "rounded-lg px-4 py-2 text-xs font-bold transition-all",
                  activeTab === "analytics"
                    ? "bg-[var(--primary)] text-white"
                    : "bg-[var(--card)] text-[var(--muted)] hover:text-[var(--foreground)]"
                )}
              >
                Analytics
              </button>
            </div>

            {/* Tab content */}
            <div className="p-4">
              {activeTab === "mission" && selectedMission && (
                <MissionControl 
                  drone={selected} 
                  mission={selectedMission} 
                  onCommand={(cmd) => handleDroneCommand(selected.id, cmd)}
                />
              )}
              {activeTab === "feed" && selected.status === "active" && (
                <DroneFeedViewer drone={selected} />
              )}
              {activeTab === "feed" && selected.status !== "active" && (
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-8 text-center">
                  <p className="text-sm text-[var(--muted)]">Live feed unavailable — drone offline</p>
                  <p className="mt-2 text-xs text-[var(--muted)]">Connect drone via IoT Manager to view live feed</p>
                </div>
              )}
              {activeTab === "analytics" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {selectedMission && selectedMission.waypoints.length > 0 && (
                      <FlightPathVisualizer drone={selected} mission={selectedMission} />
                    )}
                    <MissionHistory />
                  </div>
                  <AISuggestedRoutes />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Command status notification */}
        {commandStatus && (
          <div className={clsx(
            "rounded-2xl border p-4",
            commandStatus.type === "success" ? "border-emerald-500/30 bg-emerald-500/10" : "border-rose-500/30 bg-rose-500/10"
          )}>
            <p className={clsx(
              "text-sm font-bold",
              commandStatus.type === "success" ? "text-emerald-400" : "text-rose-400"
            )}>
              {commandStatus.message}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
