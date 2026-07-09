import type { DeviceType } from "@/context/DeviceContext";
import type { MapStyle } from "@/context/SettingsContext";

export const COVERAGE_COLOR: Record<DeviceType, string> = {
  drone: "#3b82f6",
  cctv: "#a855f7",
  sensor: "#10b981",
  v2x: "#f59e0b",
  radar: "#ef4444",
  traffic_light: "#eab308",
};

export type TheaterMapControls = {
  mapStyle: MapStyle;
  visibleTypes: Set<DeviceType>;
  showSignals: boolean;
  showCoverage: boolean;
  showHeatmap: boolean;
  enableClustering: boolean;
  showTrafficCorridors: boolean;
};

export const DEFAULT_THEATER_CONTROLS: TheaterMapControls = {
  mapStyle: "dark",
  visibleTypes: new Set<DeviceType>(["drone", "cctv", "sensor", "v2x", "radar", "traffic_light"]),
  showSignals: true,
  showCoverage: true,
  showHeatmap: true,
  enableClustering: true,
  showTrafficCorridors: true,
};

export const DEVICE_TYPE_LABELS: Record<DeviceType, string> = {
  drone: "Drone",
  cctv: "CCTV",
  sensor: "Sensor",
  v2x: "V2X Node",
  radar: "Radar",
  traffic_light: "Traffic Light",
};

export const MAP_STYLE_OPTIONS: { id: MapStyle; label: string }[] = [
  { id: "dark", label: "Dark" },
  { id: "light", label: "Light" },
  { id: "satellite", label: "Satellite" },
];
