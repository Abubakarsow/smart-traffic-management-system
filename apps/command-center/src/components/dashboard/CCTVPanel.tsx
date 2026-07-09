"use client";

import React, { useEffect, useState } from "react";
import { Camera, Eye, EyeOff, Plus, Video, VideoOff, Wifi, X } from "lucide-react";
import clsx from "clsx";
import CCTVFeedViewport, { type FeedDetectionStats } from "@/components/dashboard/cctv/CCTVFeedViewport";

interface CctvFeed {
  id: string;
  location: string;
  city: string;
  status: "live" | "offline";
  alerts: number;
}

function ConnectModal({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({ name: "", ip: "", location: "", city: "", protocol: "RTSP" });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
          <div>
            <h3 className="font-bold text-[var(--foreground)]">Register Camera</h3>
            <p className="mt-0.5 text-xs text-[var(--muted)]">Add an RTSP/HLS source to the VMS registry.</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-[var(--muted)] hover:text-[var(--foreground)]">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="space-y-3 p-5">
          {[
            { label: "Camera ID", key: "name" as const, placeholder: "CAM-011" },
            { label: "Stream URL", key: "ip" as const, placeholder: "rtsp://192.168.1.100:554/stream1" },
            { label: "Location", key: "location" as const, placeholder: "Main St & 5th Ave" },
            { label: "City", key: "city" as const, placeholder: "New York" },
          ].map((f) => (
            <div key={f.key}>
              <label className="mb-1 block text-xs font-semibold text-[var(--muted)]">{f.label}</label>
              <input
                value={form[f.key]}
                onChange={set(f.key)}
                placeholder={f.placeholder}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:border-[var(--primary)]"
              />
            </div>
          ))}
        </div>
        <div className="flex gap-3 border-t border-[var(--border)] p-5">
          <button onClick={onClose} className="flex-1 rounded-lg border border-[var(--border)] py-2 text-sm font-semibold">
            Cancel
          </button>
          <button onClick={onClose} className="flex-1 rounded-lg bg-[var(--primary)] py-2 text-sm font-semibold text-white">
            Register
          </button>
        </div>
      </div>
    </div>
  );
}

interface CCTVPanelProps {
  feeds: CctvFeed[];
  initialFeedId?: string;
  panelRef?: React.RefObject<HTMLElement | null>;
}

export default function CCTVPanel({ feeds, initialFeedId, panelRef }: CCTVPanelProps) {
  const [activeCam, setActiveCam] = useState(() => feeds.find((f) => f.id === initialFeedId) ?? feeds[0]);
  const [showModal, setShowModal] = useState(false);
  const [showDetections, setShowDetections] = useState(true);
  const [stats, setStats] = useState<FeedDetectionStats>({
    count: 0,
    fps: 0,
    latency: 0,
    processed: 0,
    vehicleCount: 0,
    pedestrianCount: 0,
  });

  useEffect(() => {
    if (!initialFeedId) return;
    const feed = feeds.find((f) => f.id === initialFeedId);
    if (feed) setActiveCam(feed);
  }, [initialFeedId, feeds]);

  const liveCams = feeds.filter((f) => f.status === "live");

  return (
    <>
      <section ref={panelRef as React.RefObject<HTMLElement>} className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]">
        <div className="flex flex-col gap-4 border-b border-[var(--border)] px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-[var(--foreground)]">
              <Camera className="h-4 w-4 text-[var(--primary)]" />
              Video Management · Live Feeds
            </h3>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Real traffic camera streams with analytics overlays synced to visible targets only.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowDetections((v) => !v)}
              className={clsx(
                "inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold",
                showDetections
                  ? "border-[var(--primary)]/30 bg-[var(--primary)]/10 text-[var(--primary)]"
                  : "border-[var(--border)] text-[var(--muted)]"
              )}
            >
              {showDetections ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              Analytics
            </button>
            <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-500">
              {liveCams.length} online
            </span>
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--primary)] px-3 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Add camera
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[1fr_280px]">
          <div className="border-b border-[var(--border)] xl:border-b-0 xl:border-r">
            <div className="h-[min(56vh,480px)] min-h-[340px] bg-black">
              <CCTVFeedViewport
                cameraId={activeCam.id}
                cameraLabel={activeCam.id}
                location={activeCam.location}
                city={activeCam.city}
                isLive={activeCam.status === "live"}
                showDetections={showDetections}
                hasAlert={activeCam.alerts > 0}
                onStatsChange={setStats}
              />
            </div>

            <div className="grid grid-cols-2 gap-px border-t border-[var(--border)] bg-[var(--border)] md:grid-cols-4">
              <Metric label="Targets" value={String(stats.count)} />
              <Metric label="Vehicles" value={String(stats.vehicleCount)} />
              <Metric label="Pedestrians" value={String(stats.pedestrianCount)} />
              <Metric label="Stream" value={stats.fps > 0 ? `${stats.fps} fps` : "—"} />
            </div>
          </div>

          <div>
            <div className="border-b border-[var(--border)] px-4 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">Camera list</p>
            </div>
            <div className="max-h-[min(56vh,480px)] divide-y divide-[var(--border)] overflow-y-auto xl:min-h-[340px]">
              {feeds.map((cam) => (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => setActiveCam(cam)}
                  className={clsx(
                    "w-full px-4 py-3 text-left transition-colors hover:bg-[var(--background)]",
                    activeCam.id === cam.id && "bg-[var(--background)]"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-start gap-2">
                      {cam.status === "live" ? (
                        <Video className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                      ) : (
                        <VideoOff className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold">{cam.id}</p>
                        <p className="truncate text-[11px] text-[var(--muted)]">{cam.location}</p>
                        <p className="text-[11px] text-[var(--muted)]">{cam.city}</p>
                      </div>
                    </div>
                    <span
                      className={clsx(
                        "rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase",
                        cam.status === "live" ? "bg-emerald-500/10 text-emerald-500" : "bg-slate-500/10 text-slate-500"
                      )}
                    >
                      {cam.status}
                    </span>
                  </div>
                  {cam.status === "live" && activeCam.id === cam.id && (
                    <p className="mt-2 flex items-center gap-1 text-[10px] text-[var(--muted)]">
                      <Wifi className="h-3 w-3" /> Connected · {stats.latency > 0 ? `${stats.latency}ms` : "link up"}
                    </p>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {showModal && <ConnectModal onClose={() => setShowModal(false)} />}
    </>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-[var(--card)] px-4 py-3">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">{label}</p>
      <p className="mt-1 text-lg font-bold text-[var(--foreground)]">{value}</p>
    </div>
  );
}
