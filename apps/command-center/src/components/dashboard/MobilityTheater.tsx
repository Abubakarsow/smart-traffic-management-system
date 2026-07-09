"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import clsx from "clsx";
import {
  Crosshair,
  Expand,
  Layers3,
  LocateFixed,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  RotateCcw,
  Search,
  Signal,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { Device, DeviceType } from "@/context/DeviceContext";
import { useDevices } from "@/context/DeviceContext";
import {
  COVERAGE_COLOR,
  DEFAULT_THEATER_CONTROLS,
  DEVICE_TYPE_LABELS,
  MAP_STYLE_OPTIONS,
  type TheaterMapControls,
} from "@/components/dashboard/map-types";

const TrafficMap = dynamic(() => import("@/components/dashboard/TrafficMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[#020617]">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-purple-500 border-t-transparent" />
    </div>
  ),
});

type ViewMode = "compact" | "expanded" | "fullscreen";

interface MobilityTheaterProps {
  selectedCameraId?: string;
  onCameraSelect?: (device: Device) => void;
}

const STORAGE_KEY = "stms_theater_controls";

function loadStoredControls(): TheaterMapControls {
  if (typeof window === "undefined") return DEFAULT_THEATER_CONTROLS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_THEATER_CONTROLS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_THEATER_CONTROLS,
      ...parsed,
      visibleTypes: new Set(parsed.visibleTypes ?? [...DEFAULT_THEATER_CONTROLS.visibleTypes]),
    };
  } catch {
    return DEFAULT_THEATER_CONTROLS;
  }
}

export default function MobilityTheater({ selectedCameraId, onCameraSelect }: MobilityTheaterProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { devices, signals } = useDevices();

  const [controls, setControls] = useState<TheaterMapControls>(DEFAULT_THEATER_CONTROLS);
  const [viewMode, setViewMode] = useState<ViewMode>("expanded");
  const [panelOpen, setPanelOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [flyToDeviceId, setFlyToDeviceId] = useState<string | null>(null);
  const [fitBoundsTrigger, setFitBoundsTrigger] = useState(0);
  const [mapAction, setMapAction] = useState<"zoom-in" | "zoom-out" | "fit-all" | "reset" | null>(null);
  const [mapState, setMapState] = useState<{ center: [number, number]; zoom: number; cursor?: [number, number] }>({
    center: [40.730610, -73.935242],
    zoom: 5,
  });

  useEffect(() => {
    setControls(loadStoredControls());
  }, []);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...controls,
        visibleTypes: [...controls.visibleTypes],
      })
    );
  }, [controls]);

  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement && viewMode === "fullscreen") {
        setViewMode("expanded");
      }
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, [viewMode]);

  const filteredDevices = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return devices;
    return devices.filter(
      (device) =>
        device.name.toLowerCase().includes(query) ||
        device.id.toLowerCase().includes(query) ||
        device.type.toLowerCase().includes(query)
    );
  }, [devices, searchQuery]);

  const activeCount = devices.filter((d) => d.status === "active").length;
  const criticalSignals = signals.filter((s) => s.strength >= 80).length;

  const updateControl = <K extends keyof TheaterMapControls>(key: K, value: TheaterMapControls[K]) => {
    setControls((prev) => ({ ...prev, [key]: value }));
  };

  const toggleDeviceType = (type: DeviceType) => {
    setControls((prev) => {
      const next = new Set(prev.visibleTypes);
      next.has(type) ? next.delete(type) : next.add(type);
      return { ...prev, visibleTypes: next };
    });
  };

  const handleFitAll = () => {
    setFitBoundsTrigger((n) => n + 1);
    setMapAction("fit-all");
  };

  const handleFullscreen = async () => {
    if (viewMode === "fullscreen") {
      await document.exitFullscreen?.();
      setViewMode("expanded");
      return;
    }
    if (containerRef.current?.requestFullscreen) {
      await containerRef.current.requestFullscreen();
      setViewMode("fullscreen");
    }
  };

  const handleLocateDevice = (deviceId: string) => {
    setFlyToDeviceId(deviceId);
    setSearchQuery("");
    window.setTimeout(() => setFlyToDeviceId(null), 1500);
  };

  const handleMapActionHandled = useCallback(() => setMapAction(null), []);

  const mapHeightClass =
    viewMode === "fullscreen"
      ? "h-[calc(100vh-8rem)] min-h-[520px]"
      : viewMode === "expanded"
        ? "h-[min(72vh,760px)] min-h-[520px]"
        : "h-[440px]";

  return (
    <div
      ref={containerRef}
      className={clsx(
        "overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-xl",
        viewMode === "fullscreen" && "mobility-theater-fullscreen rounded-none border-0"
      )}
    >
      <div className="border-b border-[var(--border)] p-4 lg:p-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-bold text-[var(--foreground)]">
              <Signal className="h-5 w-5 text-[var(--primary)]" />
              Live Mobility Theater
            </h3>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Independent map command surface with layers, search, clustering, corridors, and vision-linked CCTV intelligence.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-emerald-500">
              {activeCount} assets live
            </span>
            <span className="rounded-full bg-cyan-500/10 px-3 py-1 text-cyan-400">
              {signals.length} signal pings
            </span>
            <span className="rounded-full bg-rose-500/10 px-3 py-1 text-rose-500">
              {criticalSignals} high intensity
            </span>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 xl:flex-row xl:items-center">
          <div className="relative min-w-[220px] flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search devices by name, ID, or type…"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-2.5 pl-9 pr-3 text-sm text-[var(--foreground)] outline-none focus:border-[var(--primary)]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--foreground)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ToolbarButton icon={Minus} label="Zoom out" onClick={() => setMapAction("zoom-out")} />
            <ToolbarButton icon={Plus} label="Zoom in" onClick={() => setMapAction("zoom-in")} />
            <ToolbarButton icon={LocateFixed} label="Fit all assets" onClick={handleFitAll} />
            <ToolbarButton icon={RotateCcw} label="Reset view" onClick={() => setMapAction("reset")} />
            <ToolbarButton
              icon={panelOpen ? SlidersHorizontal : Layers3}
              label="Toggle layers"
              active={panelOpen}
              onClick={() => setPanelOpen((open) => !open)}
            />
            <ToolbarButton
              icon={viewMode === "compact" ? Expand : Minimize2}
              label={viewMode === "compact" ? "Expand map" : "Compact map"}
              active={viewMode !== "compact"}
              onClick={() => setViewMode((mode) => (mode === "compact" ? "expanded" : "compact"))}
            />
            <ToolbarButton
              icon={viewMode === "fullscreen" ? Minimize2 : Maximize2}
              label="Fullscreen"
              active={viewMode === "fullscreen"}
              onClick={handleFullscreen}
            />
          </div>
        </div>

        {searchQuery && filteredDevices.length > 0 && (
          <div className="mt-3 max-h-40 overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--background)]">
            {filteredDevices.slice(0, 8).map((device) => (
              <button
                key={device.id}
                type="button"
                onClick={() => handleLocateDevice(device.id)}
                className="flex w-full items-center justify-between gap-3 border-b border-[var(--border)] px-4 py-2.5 text-left last:border-b-0 hover:bg-[var(--card)]"
              >
                <div>
                  <p className="text-sm font-bold text-[var(--foreground)]">{device.name}</p>
                  <p className="text-xs text-[var(--muted)]">
                    {DEVICE_TYPE_LABELS[device.type]} · {device.id}
                  </p>
                </div>
                <Crosshair className="h-4 w-4 shrink-0 text-[var(--primary)]" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className={clsx("relative", mapHeightClass)}>
        <TrafficMap
          variant="theater"
          theaterControls={controls}
          selectedCameraId={selectedCameraId}
          onCameraSelect={onCameraSelect}
          flyToDeviceId={flyToDeviceId}
          fitBoundsTrigger={fitBoundsTrigger}
          mapAction={mapAction}
          onMapActionHandled={handleMapActionHandled}
          onMapStateChange={setMapState}
          hideBuiltInOverlays
        />

        {panelOpen && (
          <aside className="mobility-theater-panel absolute right-4 top-4 z-[1000] w-[min(100%,300px)] rounded-2xl border border-white/10 bg-black/82 p-4 shadow-2xl backdrop-blur-md">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Map Controls</p>
              <button type="button" onClick={() => setPanelOpen(false)} className="text-slate-500 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-4">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">Basemap</p>
              <div className="grid grid-cols-3 gap-2">
                {MAP_STYLE_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => updateControl("mapStyle", option.id)}
                    className={clsx(
                      "rounded-lg px-2 py-2 text-[11px] font-bold transition-colors",
                      controls.mapStyle === option.id
                        ? "bg-[var(--primary)] text-white"
                        : "border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-4 space-y-2">
              <LayerToggle
                label="Coverage zones"
                active={controls.showCoverage}
                onClick={() => updateControl("showCoverage", !controls.showCoverage)}
              />
              <LayerToggle
                label="Signal heatmap"
                active={controls.showHeatmap}
                onClick={() => updateControl("showHeatmap", !controls.showHeatmap)}
              />
              <LayerToggle
                label="Signal pings"
                active={controls.showSignals}
                onClick={() => updateControl("showSignals", !controls.showSignals)}
              />
              <LayerToggle
                label="Smart clustering"
                active={controls.enableClustering}
                onClick={() => updateControl("enableClustering", !controls.enableClustering)}
              />
              <LayerToggle
                label="Traffic corridors"
                active={controls.showTrafficCorridors}
                onClick={() => updateControl("showTrafficCorridors", !controls.showTrafficCorridors)}
              />
            </div>

            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">Asset Layers</p>
              <div className="max-h-44 space-y-1 overflow-y-auto pr-1">
                {(Object.keys(DEVICE_TYPE_LABELS) as DeviceType[]).map((type) => {
                  const active = controls.visibleTypes.has(type);
                  const online = devices.filter((d) => d.type === type && d.status === "active").length;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => toggleDeviceType(type)}
                      className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 hover:bg-white/5"
                      style={{ opacity: active ? 1 : 0.4 }}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ background: active ? COVERAGE_COLOR[type] : "#64748b" }}
                        />
                        <span className="text-xs text-slate-200">{DEVICE_TYPE_LABELS[type]}</span>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-400">{online}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        )}

        <div className="absolute bottom-4 left-4 z-[1000] rounded-xl border border-white/10 bg-black/80 px-3 py-2 backdrop-blur-md">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Viewport</p>
          <p className="text-xs font-semibold text-white">
            Zoom {mapState.zoom.toFixed(1)} · {mapState.center[0].toFixed(4)}, {mapState.center[1].toFixed(4)}
          </p>
          {mapState.cursor && (
            <p className="text-[10px] text-slate-500">
              Cursor {mapState.cursor[0].toFixed(4)}, {mapState.cursor[1].toFixed(4)}
            </p>
          )}
        </div>

        <div className="absolute left-4 top-4 z-[1000] rounded-xl border border-purple-500/20 bg-black/80 px-3 py-2 backdrop-blur-md">
          <p className="text-[10px] font-bold uppercase tracking-widest text-purple-300">Live Scan</p>
          <p className="text-sm font-black text-white">{devices.length} assets mapped</p>
        </div>
      </div>
    </div>
  );
}

function ToolbarButton({
  icon: Icon,
  label,
  onClick,
  active = false,
}: {
  icon: React.ElementType;
  label: string;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className={clsx(
        "inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition-colors",
        active
          ? "border-[var(--primary)]/40 bg-[var(--primary)]/10 text-[var(--primary)]"
          : "border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] hover:border-[var(--primary)]/40"
      )}
    >
      <Icon className="h-4 w-4" />
      <span className="hidden lg:inline">{label}</span>
    </button>
  );
}

function LayerToggle({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-left hover:bg-white/10"
    >
      <span className="text-xs font-medium text-slate-200">{label}</span>
      <span
        className={clsx(
          "rounded px-2 py-0.5 text-[10px] font-bold",
          active ? "bg-emerald-500/15 text-emerald-400" : "bg-slate-700/40 text-slate-400"
        )}
      >
        {active ? "ON" : "OFF"}
      </span>
    </button>
  );
}
