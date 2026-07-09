"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BrainCircuit,
  Building2,
  Clock3,
  Database,
  Gauge,
  Globe2,
  LockKeyhole,
  Network,
  RadioTower,
  Route,
  Search,
  Server,
  ShieldAlert,
  ShieldCheck,
  Siren,
  Users,
  Zap,
} from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import MobilityTheater from "@/components/dashboard/MobilityTheater";
import CCTVPanel from "@/components/dashboard/CCTVPanel";
import DronePanel from "@/components/dashboard/DronePanel";
import clsx from "clsx";
import type { Device } from "@/context/DeviceContext";

const networkLoad = [
  { time: "08:00", flow: 42, incidents: 8 },
  { time: "09:00", flow: 58, incidents: 11 },
  { time: "10:00", flow: 66, incidents: 10 },
  { time: "11:00", flow: 71, incidents: 14 },
  { time: "12:00", flow: 84, incidents: 16 },
  { time: "13:00", flow: 79, incidents: 12 },
  { time: "14:00", flow: 88, incidents: 18 },
];

const corridors = [
  { name: "Northern Arterial", city: "New York", congestion: 82, status: "Elevated", trend: "+11%" },
  { name: "Harbor Emergency Spine", city: "Boston", congestion: 34, status: "Clear", trend: "-7%" },
  { name: "Airport Logistics Loop", city: "Chicago", congestion: 63, status: "Watch", trend: "+4%" },
  { name: "Downtown Grid", city: "Seattle", congestion: 91, status: "Critical", trend: "+18%" },
];

const serviceMesh = [
  { name: "Auth Service", status: "Optimal", uptime: "99.99%", latency: "12ms", icon: ShieldCheck, path: "/super-admin/auth", color: "text-emerald-400" },
  { name: "Traffic Engine", status: "Optimal", uptime: "99.95%", latency: "45ms", icon: Activity, path: "/super-admin/traffic", color: "text-emerald-400" },
  { name: "TimescaleDB", status: "Warning", uptime: "99.12%", latency: "150ms", icon: Database, path: "/super-admin/database", color: "text-amber-400" },
  { name: "AI Orchestrator", status: "Optimal", uptime: "99.91%", latency: "80ms", icon: BrainCircuit, path: "/super-admin/ai", color: "text-emerald-400" },
  { name: "Realtime Socket", status: "Optimal", uptime: "99.97%", latency: "28ms", icon: RadioTower, path: "/super-admin/traffic", color: "text-emerald-400" },
  { name: "Emergency Routing", status: "Degraded", uptime: "98.81%", latency: "210ms", icon: Route, path: "/super-admin/clearance", color: "text-rose-400" },
];

const aiActions = [
  { label: "Green wave pushed to Broadway corridor", confidence: 96, impact: "-7m ETA", severity: "Approved" },
  { label: "Ambulance priority path reserved", confidence: 99, impact: "2.8 km", severity: "Live" },
  { label: "Signal split anomaly isolated", confidence: 91, impact: "Node 42", severity: "Review" },
];

const auditEvents = [
  { event: "Root Super Admin updated clearance policy", time: "Just now", tone: "info" },
  { event: "Auth Service blocked suspicious token replay", time: "3 min ago", tone: "danger" },
  { event: "Tenant sync completed for 14 cities", time: "9 min ago", tone: "success" },
  { event: "Database replication lag crossed warning threshold", time: "18 min ago", tone: "warning" },
];

const cctvFeeds = [
  { id: "cam-101", location: "Times Square", city: "New York", status: "live" as const, alerts: 0 },
  { id: "cam-102", location: "Broadway & 42nd", city: "New York", status: "live" as const, alerts: 0 },
  { id: "cam-103", location: "Holland Tunnel", city: "New York", status: "live" as const, alerts: 0 },
  { id: "cam-104", location: "Brooklyn Bridge", city: "New York", status: "offline" as const, alerts: 1 },
  { id: "cam-111", location: "Harbor Tunnel Entrance", city: "Boston", status: "live" as const, alerts: 1 },
  { id: "cam-112", location: "Fenway", city: "Boston", status: "live" as const, alerts: 0 },
  { id: "cam-121", location: "O'Hare Gate", city: "Chicago", status: "live" as const, alerts: 0 },
  { id: "cam-122", location: "Wacker Drive", city: "Chicago", status: "live" as const, alerts: 0 },
  { id: "cam-131", location: "Downtown Grid Node 42", city: "Seattle", status: "offline" as const, alerts: 2 },
  { id: "cam-132", location: "Pike Place", city: "Seattle", status: "live" as const, alerts: 0 },
];

export default function SuperAdminDashboard() {
  const router = useRouter();
  const cctvPanelRef = useRef<HTMLElement>(null);
  const [activeCam, setActiveCam] = useState(cctvFeeds[0]);

  const handleCameraSelect = (device: Device) => {
    const feed = cctvFeeds.find(f => f.id === device.id);
    if (feed) {
      setActiveCam(feed);
      setTimeout(() => {
        cctvPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }
  };

  const commandStats = [
    { title: "Cities Online", value: "14", detail: "3 regions scaling", icon: Building2, color: "text-[var(--primary)]", path: "/super-admin/tenants" },
    { title: "Active Assets", value: "7,842", detail: "CCTV, UAV, V2X, sensors", icon: Network, color: "text-cyan-400", path: "/super-admin/traffic" },
    { title: "Critical Incidents", value: "18", detail: "5 awaiting escalation", icon: Siren, color: "text-rose-400", path: "/super-admin/clearance" },
    { title: "AI Decisions/hr", value: "1,240", detail: "96.4% confidence avg", icon: Zap, color: "text-amber-400", path: "/super-admin/ai" },
  ];

  return (
    <div className="space-y-6 pb-6">
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-xl">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
          <div className="max-w-3xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--primary)]/20 bg-[var(--primary)]/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-[var(--primary)]">
              <Globe2 className="h-4 w-4" />
              Global Command Authority
            </div>
            <h2 className="text-3xl font-black tracking-tight text-[var(--foreground)] md:text-4xl">
              Strategic Mobility Control
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">
              Govern city deployments, service health, access control, AI interventions, emergency routing, and live mobility pressure from one command surface.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:flex">
            <CommandButton icon={Users} label="Manage Access" onClick={() => router.push("/super-admin/users")} />
            <CommandButton icon={ShieldAlert} label="Issue Clearance" onClick={() => router.push("/super-admin/clearance")} />
            <CommandButton icon={Server} label="System Config" onClick={() => router.push("/super-admin/config")} primary />
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {commandStats.map((stat) => (
          <button
            key={stat.title}
            type="button"
            onClick={() => router.push(stat.path)}
            className="group cursor-pointer rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 text-left shadow-lg transition-all hover:border-[var(--primary)]/40 hover:shadow-[0_18px_40px_rgba(0,123,255,0.12)]"
          >
            <div className="mb-4 flex items-start justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">{stat.title}</p>
                <h3 className="mt-2 text-3xl font-black text-[var(--foreground)]">{stat.value}</h3>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-2">
                <stat.icon className={clsx("h-5 w-5", stat.color)} />
              </div>
            </div>
            <p className="text-sm text-[var(--muted)]">{stat.detail}</p>
          </button>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-[1.45fr_0.9fr]">
        <MobilityTheater
          selectedCameraId={activeCam.id}
          onCameraSelect={handleCameraSelect}
        />

        <div className="grid gap-6">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="flex items-center gap-2 text-lg font-bold text-[var(--foreground)]">
                  <Gauge className="h-5 w-5 text-cyan-400" />
                  Network Load
                </h3>
                <p className="text-xs text-[var(--muted)]">Traffic pressure and incident density</p>
              </div>
              <span className="rounded-full bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-500">High demand</span>
            </div>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={networkLoad}>
                  <defs>
                    <linearGradient id="flowGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00E0FF" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#00E0FF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="time" stroke="var(--muted)" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--muted)" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12 }} />
                  <Area type="monotone" dataKey="flow" stroke="#007BFF" strokeWidth={3} fill="url(#flowGradient)" />
                  <Area type="monotone" dataKey="incidents" stroke="#ef4444" strokeWidth={2} fill="transparent" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-bold text-[var(--foreground)]">
                <BrainCircuit className="h-5 w-5 text-[var(--primary)]" />
                AI Command Queue
              </h3>
              <button onClick={() => router.push("/super-admin/ai")} className="text-xs font-bold text-[var(--primary)] hover:text-[var(--secondary)]">
                Open AI
              </button>
            </div>
            <div className="space-y-3">
              {aiActions.map((action) => (
                <div key={action.label} className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-bold text-[var(--foreground)]">{action.label}</p>
                    <span className="rounded-full bg-[var(--primary)]/10 px-2 py-1 text-[10px] font-bold text-[var(--primary)]">{action.severity}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-[var(--muted)]">
                    <span>Confidence {action.confidence}%</span>
                    <span>{action.impact}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_1fr]">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-xl">
          <div className="flex items-center justify-between border-b border-[var(--border)] p-5">
            <div>
              <h3 className="flex items-center gap-2 text-lg font-bold text-[var(--foreground)]">
                <Server className="h-5 w-5 text-[var(--primary)]" />
                Service Mesh Control
              </h3>
              <p className="text-xs text-[var(--muted)]">Click any service to inspect its control page.</p>
            </div>
            <button onClick={() => router.push("/super-admin/config")} className="rounded-xl border border-[var(--border)] px-3 py-2 text-xs font-bold text-[var(--foreground)] hover:border-[var(--primary)]">
              Configure
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 p-5 md:grid-cols-2">
            {serviceMesh.map((service) => (
              <button
                key={service.name}
                onClick={() => router.push(service.path)}
                className="group rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 text-left transition-all hover:border-[var(--primary)]/40"
              >
                <div className="mb-4 flex items-center justify-between">
                  <service.icon className={clsx("h-5 w-5", service.color)} />
                  <ArrowRight className="h-4 w-4 text-[var(--muted)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--primary)]" />
                </div>
                <p className="font-bold text-[var(--foreground)]">{service.name}</p>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className={service.color}>{service.status}</span>
                  <span className="text-[var(--muted)]">{service.uptime} uptime</span>
                  <span className="text-[var(--muted)]">{service.latency}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-xl">
          <div className="flex flex-col gap-4 border-b border-[var(--border)] p-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="flex items-center gap-2 text-lg font-bold text-[var(--foreground)]">
                <Route className="h-5 w-5 text-cyan-400" />
                Corridor Authority
              </h3>
              <p className="text-xs text-[var(--muted)]">Regional pressure, escalation and operational trends.</p>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
              <input
                placeholder="Search regions"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-2 pl-9 pr-3 text-sm text-[var(--foreground)] outline-none focus:border-[var(--primary)] md:w-48"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[var(--border)] text-xs uppercase tracking-wide text-[var(--muted)]">
                  <th className="px-5 py-4">Corridor</th>
                  <th className="px-5 py-4">Load</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Trend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {corridors.map((corridor) => (
                  <tr key={corridor.name} className="hover:bg-[var(--background)]">
                    <td className="px-5 py-4">
                      <p className="text-sm font-bold text-[var(--foreground)]">{corridor.name}</p>
                      <p className="text-xs text-[var(--muted)]">{corridor.city}</p>
                    </td>
                    <td className="px-5 py-4">
                      <div className="h-2 w-28 overflow-hidden rounded-full bg-[var(--background)]">
                        <div
                          className={clsx("h-full rounded-full", corridor.congestion > 85 ? "bg-rose-500" : corridor.congestion > 60 ? "bg-amber-500" : "bg-emerald-500")}
                          style={{ width: `${corridor.congestion}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className={clsx(
                        "rounded-full px-2 py-1 text-xs font-bold",
                        corridor.status === "Critical" ? "bg-rose-500/10 text-rose-500" :
                        corridor.status === "Elevated" ? "bg-amber-500/10 text-amber-500" :
                        corridor.status === "Watch" ? "bg-blue-500/10 text-blue-500" :
                        "bg-emerald-500/10 text-emerald-500"
                      )}>
                        {corridor.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right text-sm font-bold text-[var(--foreground)]">{corridor.trend}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xl">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-lg font-bold text-[var(--foreground)]">
              <LockKeyhole className="h-5 w-5 text-amber-400" />
              Governance Audit
            </h3>
            <Clock3 className="h-5 w-5 text-[var(--muted)]" />
          </div>
          <div className="space-y-3">
            {auditEvents.map((event) => (
              <div key={event.event} className="flex gap-3 rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
                <span className={clsx(
                  "mt-1 h-2.5 w-2.5 rounded-full",
                  event.tone === "success" ? "bg-emerald-500" :
                  event.tone === "warning" ? "bg-amber-500" :
                  event.tone === "danger" ? "bg-rose-500" :
                  "bg-[var(--primary)]"
                )} />
                <div>
                  <p className="text-sm font-bold text-[var(--foreground)]">{event.event}</p>
                  <p className="mt-1 text-xs text-[var(--muted)]">{event.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xl">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="flex items-center gap-2 text-lg font-bold text-[var(--foreground)]">
                <AlertTriangle className="h-5 w-5 text-rose-400" />
                Incident Distribution
              </h3>
              <p className="text-xs text-[var(--muted)]">Critical events by operating hour</p>
            </div>
            <button onClick={() => router.push("/operator/incidents")} className="text-xs font-bold text-[var(--primary)]">
              Review
            </button>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={networkLoad}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="time" stroke="var(--muted)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--muted)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12 }} />
                <Bar dataKey="incidents" fill="#ef4444" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
      {/* ── CCTV Intelligence Panel ── */}
      <CCTVPanel
        feeds={cctvFeeds}
        initialFeedId={activeCam.id}
        panelRef={cctvPanelRef}
      />

      {/* ── UAV Fleet Command ── */}
      <DronePanel />
    </div>
  );
}
function CommandButton({
  icon: Icon,
  label,
  onClick,
  primary = false,
}: {
  icon: React.ElementType;
  label: string;
  onClick: () => void;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-all active:scale-95",
        primary
          ? "brand-gradient text-white shadow-lg shadow-blue-500/20"
          : "border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] hover:border-[var(--primary)]"
      )}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );
}
