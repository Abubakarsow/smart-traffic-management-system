"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  CircleMarker,
  Circle,
  Polyline,
  ScaleControl,
  useMap,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useDevices } from "@/context/DeviceContext";
import { useSettings } from "@/context/SettingsContext";
import type { Device, DeviceType } from "@/context/DeviceContext";
import type { MapStyle } from "@/context/SettingsContext";
import DeviceSidePanel from "@/components/dashboard/DeviceSidePanel";
import {
  COVERAGE_COLOR,
  DEFAULT_THEATER_CONTROLS,
  type TheaterMapControls,
} from "@/components/dashboard/map-types";

const ICON_SVG: Record<DeviceType, { svg: string; color: string }> = {
  drone: { color: "#3b82f6", svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#3b82f6" width="18" height="18"><circle cx="12" cy="12" r="3"/><path d="M5 5l3 3M19 5l-3 3M5 19l3-3M19 19l-3-3" stroke="#3b82f6" stroke-width="2" stroke-linecap="round"/><circle cx="4" cy="4" r="2" fill="#3b82f6"/><circle cx="20" cy="4" r="2" fill="#3b82f6"/><circle cx="4" cy="20" r="2" fill="#3b82f6"/><circle cx="20" cy="20" r="2" fill="#3b82f6"/></svg>` },
  cctv: { color: "#a855f7", svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" width="18" height="18"><rect x="2" y="7" width="15" height="10" rx="2" fill="#a855f7"/><path d="M17 9l5-3v12l-5-3V9z" fill="#a855f7"/><circle cx="9" cy="12" r="2" fill="white" opacity="0.8"/></svg>` },
  sensor: { color: "#10b981", svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" width="18" height="18"><circle cx="12" cy="12" r="3" fill="#10b981"/><path d="M6.3 6.3a8 8 0 0 0 0 11.4M17.7 6.3a8 8 0 0 1 0 11.4" stroke="#10b981" stroke-width="1.5" stroke-linecap="round"/><path d="M9.2 9.2a4 4 0 0 0 0 5.6M14.8 9.2a4 4 0 0 1 0 5.6" stroke="#10b981" stroke-width="1.5" stroke-linecap="round"/></svg>` },
  v2x: { color: "#f59e0b", svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" width="18" height="18"><rect x="3" y="11" width="18" height="7" rx="2" fill="#f59e0b"/><path d="M7 11V8a5 5 0 0 1 10 0v3" stroke="#f59e0b" stroke-width="1.5"/><circle cx="8" cy="18" r="2" fill="white"/><circle cx="16" cy="18" r="2" fill="white"/></svg>` },
  radar: { color: "#ef4444", svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" width="18" height="18"><circle cx="12" cy="12" r="2" fill="#ef4444"/><circle cx="12" cy="12" r="5" stroke="#ef4444" stroke-width="1.5" stroke-dasharray="3 2"/><circle cx="12" cy="12" r="9" stroke="#ef4444" stroke-width="1" stroke-dasharray="2 3" opacity="0.5"/><line x1="12" y1="12" x2="18" y2="6" stroke="#ef4444" stroke-width="1.5" stroke-linecap="round"/></svg>` },
  traffic_light: { color: "#eab308", svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" width="18" height="18"><rect x="8" y="2" width="8" height="20" rx="2" fill="#eab308"/><circle cx="12" cy="7" r="2" fill="#ef4444"/><circle cx="12" cy="12" r="2" fill="#f59e0b"/><circle cx="12" cy="17" r="2" fill="#10b981"/></svg>` },
};

const STATUS_RING: Record<string, string> = {
  active: "#10b981",
  offline: "#6b7280",
  maintenance: "#f59e0b",
};

const TRAFFIC_CORRIDORS: [number, number][][] = [
  [[40.758, -73.985], [40.748, -73.978], [40.735, -73.990], [40.712, -74.006]],
  [[42.360, -71.058], [42.355, -71.065], [42.347, -71.082], [42.335, -71.040]],
  [[41.878, -87.630], [41.885, -87.620], [41.892, -87.608], [41.881, -87.595]],
  [[47.609, -122.333], [47.615, -122.340], [47.620, -122.350], [47.608, -122.345]],
];

function getTileUrl(mapStyle: MapStyle) {
  switch (mapStyle) {
    case "light":
      return "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";
    case "satellite":
      return "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
    default:
      return "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";
  }
}

const createDeviceIcon = (type: DeviceType, status: string, selected = false) => {
  const { svg, color } = ICON_SVG[type];
  const ring = selected ? "#00E0FF" : (STATUS_RING[status] ?? "#6b7280");
  const size = selected ? 34 : 28;
  const half = size / 2;
  return L.divIcon({
    className: "",
    html: `<div style="position:relative;width:${size}px;height:${size}px;">
      ${selected ? `<div style="position:absolute;inset:-6px;border-radius:50%;border:2px solid #00E0FF;animation:ping 1.2s cubic-bezier(0,0,0.2,1) infinite;opacity:0.6;"></div>` : ""}
      <div style="position:absolute;inset:0;border-radius:50%;border:2px solid ${ring};background:rgba(0,0,0,0.85);display:flex;align-items:center;justify-content:center;box-shadow:0 0 ${selected ? 14 : 8}px ${color}${selected ? "cc" : "88"};">
        ${svg}
      </div>
      ${status === "active" ? `<span style="position:absolute;top:-2px;right:-2px;width:8px;height:8px;border-radius:50%;background:${ring};border:1.5px solid #000;"></span>` : ""}
    </div>`,
    iconSize: [size, size],
    iconAnchor: [half, half],
  });
};

const createScanIcon = (selected: boolean) => {
  const color = "#a855f7";
  const ring = selected ? "#00E0FF" : color;
  return L.divIcon({
    className: "",
    html: `<div style="position:relative;width:36px;height:36px;">
      <div style="position:absolute;inset:0;border-radius:50%;border:1.5px solid ${color};animation:ping 2s cubic-bezier(0,0,0.2,1) infinite;opacity:0.4;"></div>
      <div style="position:absolute;inset:4px;border-radius:50%;border:1.5px solid ${color};animation:ping 2s cubic-bezier(0,0,0.2,1) infinite 0.6s;opacity:0.3;"></div>
      <div style="position:absolute;inset:8px;border-radius:50%;border:2px solid ${ring};background:rgba(0,0,0,0.85);display:flex;align-items:center;justify-content:center;box-shadow:0 0 ${selected ? 14 : 8}px ${color}aa;">
        ${ICON_SVG.cctv.svg}
      </div>
      <span style="position:absolute;top:0;right:0;width:8px;height:8px;border-radius:50%;background:#10b981;border:1.5px solid #000;"></span>
    </div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });
};

const createClusterIcon = (count: number, dominantType: DeviceType) => {
  const color = COVERAGE_COLOR[dominantType];
  const size = count > 99 ? 52 : count > 9 ? 44 : 36;
  return L.divIcon({
    className: "",
    html: `<div style="width:${size}px;height:${size}px;border-radius:50%;border:2px solid ${color};background:rgba(0,0,0,0.88);display:flex;align-items:center;justify-content:center;box-shadow:0 0 16px ${color}88;font:700 13px/1 sans-serif;color:white;">${count}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
};

type DeviceCluster = {
  id: string;
  coordinates: [number, number];
  devices: Device[];
  dominantType: DeviceType;
};

function clusterDevices(devices: Device[], zoom: number, enabled: boolean): Array<Device | DeviceCluster> {
  if (!enabled || zoom >= 12 || devices.length <= 1) {
    return devices;
  }

  const cellSize = 0.35 / Math.pow(1.8, Math.max(0, zoom - 6));
  const buckets = new Map<string, Device[]>();

  for (const device of devices) {
    const latCell = Math.floor(device.coordinates[0] / cellSize);
    const lngCell = Math.floor(device.coordinates[1] / cellSize);
    const key = `${latCell}:${lngCell}:${device.type}`;
    const bucket = buckets.get(key) ?? [];
    bucket.push(device);
    buckets.set(key, bucket);
  }

  const result: Array<Device | DeviceCluster> = [];
  buckets.forEach((bucket, key) => {
    if (bucket.length === 1) {
      result.push(bucket[0]);
      return;
    }

    const lat = bucket.reduce((sum, d) => sum + d.coordinates[0], 0) / bucket.length;
    const lng = bucket.reduce((sum, d) => sum + d.coordinates[1], 0) / bucket.length;
    const typeCounts = bucket.reduce<Record<DeviceType, number>>((acc, d) => {
      acc[d.type] = (acc[d.type] ?? 0) + 1;
      return acc;
    }, {} as Record<DeviceType, number>);
    const dominantType = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0][0] as DeviceType;

    result.push({
      id: `cluster-${key}`,
      coordinates: [lat, lng],
      devices: bucket,
      dominantType,
    });
  });

  return result;
}

function InjectPingKeyframes() {
  useEffect(() => {
    const id = "leaflet-ping-keyframes";
    if (document.getElementById(id)) return;
    const style = document.createElement("style");
    style.id = id;
    style.textContent = `@keyframes ping { 75%,100% { transform:scale(2); opacity:0; } }`;
    document.head.appendChild(style);
  }, []);
  return null;
}

function FitBounds({ devices, trigger }: { devices: { coordinates: [number, number] }[]; trigger?: number }) {
  const map = useMap();
  useEffect(() => {
    if (devices.length === 0) return;
    const bounds = L.latLngBounds(devices.map((d) => d.coordinates));
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 13 });
  }, [devices, map, trigger]);
  return null;
}

function FlyToDevice({ deviceId, devices }: { deviceId?: string | null; devices: Device[] }) {
  const map = useMap();
  useEffect(() => {
    if (!deviceId) return;
    const device = devices.find((d) => d.id === deviceId);
    if (!device) return;
    map.flyTo(device.coordinates, Math.max(map.getZoom(), 14), { duration: 1.2 });
  }, [deviceId, devices, map]);
  return null;
}

function MapNavigator({
  action,
  onActionHandled,
}: {
  action?: "zoom-in" | "zoom-out" | "fit-all" | "reset" | null;
  onActionHandled?: () => void;
}) {
  const map = useMap();
  useEffect(() => {
    if (!action) return;
    if (action === "zoom-in") map.zoomIn();
    if (action === "zoom-out") map.zoomOut();
    if (action === "reset") map.setView([40.730610, -73.935242], 5);
    onActionHandled?.();
  }, [action, map, onActionHandled]);
  return null;
}

function MapTracker({
  onMapStateChange,
}: {
  onMapStateChange?: (state: { center: [number, number]; zoom: number; cursor?: [number, number] }) => void;
}) {
  const map = useMap();

  useMapEvents({
    mousemove(e) {
      onMapStateChange?.({
        center: [map.getCenter().lat, map.getCenter().lng],
        zoom: map.getZoom(),
        cursor: [e.latlng.lat, e.latlng.lng],
      });
    },
    moveend() {
      onMapStateChange?.({
        center: [map.getCenter().lat, map.getCenter().lng],
        zoom: map.getZoom(),
      });
    },
    zoomend() {
      onMapStateChange?.({
        center: [map.getCenter().lat, map.getCenter().lng],
        zoom: map.getZoom(),
      });
    },
  });

  return null;
}

function ZoomWatcher({ onZoomChange }: { onZoomChange: (zoom: number) => void }) {
  const map = useMap();
  useMapEvents({
    zoomend() {
      onZoomChange(map.getZoom());
    },
  });
  useEffect(() => {
    onZoomChange(map.getZoom());
  }, [map, onZoomChange]);
  return null;
}

function ClusterMarker({
  cluster,
}: {
  cluster: DeviceCluster;
}) {
  const map = useMap();
  return (
    <Marker
      position={cluster.coordinates}
      icon={createClusterIcon(cluster.devices.length, cluster.dominantType)}
      eventHandlers={{
        click: () => {
          map.flyTo(cluster.coordinates, Math.max(map.getZoom() + 2, 12), { duration: 0.8 });
        },
      }}
    >
      <Popup>
        <div style={{ fontFamily: "sans-serif", minWidth: 180 }}>
          <p style={{ fontWeight: 700, marginBottom: 6 }}>{cluster.devices.length} assets clustered</p>
          <p style={{ fontSize: 11, color: "#666" }}>Click cluster to zoom in</p>
        </div>
      </Popup>
    </Marker>
  );
}

export interface TrafficMapProps {
  selectedCameraId?: string;
  onCameraSelect?: (device: Device) => void;
  variant?: "default" | "theater";
  theaterControls?: TheaterMapControls;
  flyToDeviceId?: string | null;
  fitBoundsTrigger?: number;
  mapAction?: "zoom-in" | "zoom-out" | "fit-all" | "reset" | null;
  onMapActionHandled?: () => void;
  onMapStateChange?: (state: { center: [number, number]; zoom: number; cursor?: [number, number] }) => void;
  hideBuiltInOverlays?: boolean;
}

export default function TrafficMap({
  selectedCameraId,
  onCameraSelect,
  variant = "default",
  theaterControls,
  flyToDeviceId,
  fitBoundsTrigger = 0,
  mapAction,
  onMapActionHandled,
  onMapStateChange,
  hideBuiltInOverlays = false,
}: TrafficMapProps) {
  const [mounted, setMounted] = useState(false);
  const { devices, signals } = useDevices();
  const { settings } = useSettings();
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [zoomLevel, setZoomLevel] = useState(5);

  const [localVisibleTypes, setLocalVisibleTypes] = useState<Set<DeviceType>>(
    new Set(["drone", "cctv", "sensor", "v2x", "radar", "traffic_light"])
  );
  const [localShowSignals, setLocalShowSignals] = useState(true);

  const controls = theaterControls ?? {
    ...DEFAULT_THEATER_CONTROLS,
    mapStyle: settings.mapStyle,
    visibleTypes: localVisibleTypes,
    showSignals: localShowSignals,
  };

  const mapStyle = variant === "theater" ? controls.mapStyle : settings.mapStyle;
  const visibleTypes = variant === "theater" ? controls.visibleTypes : localVisibleTypes;
  const showSignals = variant === "theater" ? controls.showSignals : localShowSignals;

  const toggleType = (type: DeviceType) => {
    setLocalVisibleTypes((prev) => {
      const next = new Set(prev);
      next.has(type) ? next.delete(type) : next.add(type);
      return next;
    });
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  const visibleDevices = useMemo(
    () => devices.filter((d) => visibleTypes.has(d.type)),
    [devices, visibleTypes]
  );

  const nonCctvItems = useMemo(() => {
    const nonCctv = visibleDevices.filter((d) => d.type !== "cctv");
    return clusterDevices(nonCctv, zoomLevel, controls.enableClustering && variant === "theater");
  }, [visibleDevices, zoomLevel, controls.enableClustering, variant]);

  const handleZoomChange = useCallback((zoom: number) => {
    setZoomLevel(zoom);
  }, []);

  if (!mounted) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#020617]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-purple-500 border-t-transparent" />
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Scanning for devices…</p>
        </div>
      </div>
    );
  }

  const counts = {
    drone: devices.filter((d) => d.type === "drone" && d.status === "active").length,
    cctv: devices.filter((d) => d.type === "cctv" && d.status === "active").length,
    sensor: devices.filter((d) => d.type === "sensor" && d.status === "active").length,
    v2x: devices.filter((d) => d.type === "v2x" && d.status === "active").length,
    radar: devices.filter((d) => d.type === "radar" && d.status === "active").length,
  };

  const renderDevicePopup = (device: Device) => (
    <Popup>
      <div style={{ minWidth: 200, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
          <p style={{ fontWeight: 700, fontSize: 13 }}>{device.name}</p>
          <span
            style={{
              fontSize: 10,
              fontWeight: 700,
              padding: "2px 6px",
              borderRadius: 99,
              background: device.status === "active" ? "#10b98120" : "#6b728020",
              color: device.status === "active" ? "#10b981" : "#6b7280",
            }}
          >
            {device.status.toUpperCase()}
          </span>
        </div>
        <p style={{ fontSize: 11, textTransform: "uppercase", color: "#888", marginBottom: 8 }}>
          {device.type} · {device.id}
        </p>
        <div style={{ marginBottom: 10, padding: 8, background: "#f8f9fa10", borderRadius: 8, fontSize: 11 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
            <span style={{ color: "#888" }}>Location</span>
            <span style={{ color: "#fff", fontWeight: 600 }}>
              {device.coordinates[0].toFixed(4)}, {device.coordinates[1].toFixed(4)}
            </span>
          </div>
          {device.battery !== undefined && (
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <span style={{ color: "#888" }}>Battery</span>
              <span
                style={{
                  color: device.battery > 50 ? "#10b981" : device.battery > 20 ? "#f59e0b" : "#ef4444",
                  fontWeight: 600,
                }}
              >
                {device.battery}%
              </span>
            </div>
          )}
          {device.coverage && (
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "#888" }}>Coverage</span>
              <span style={{ color: "#fff", fontWeight: 600 }}>{device.coverage}m</span>
            </div>
          )}
        </div>
        <button
          onClick={() => setSelectedDevice(device)}
          style={{
            width: "100%",
            marginTop: 4,
            padding: "8px 0",
            borderRadius: 8,
            border: "none",
            background: "#007BFF",
            color: "white",
            fontWeight: 700,
            fontSize: 12,
            cursor: "pointer",
          }}
        >
          View Details
        </button>
      </div>
    </Popup>
  );

  return (
    <div className="relative h-full w-full overflow-hidden" style={{ isolation: "isolate" }}>
      <MapContainer
        center={[40.730610, -73.935242]}
        zoom={5}
        style={{ height: "100%", width: "100%" }}
        zoomControl={variant !== "theater"}
      >
        <InjectPingKeyframes />
        <TileLayer
          key={mapStyle}
          url={getTileUrl(mapStyle)}
          attribution={mapStyle === "satellite" ? "Esri, Maxar" : "&copy; CartoDB"}
        />
        <ScaleControl position="bottomright" imperial={false} />
        <FitBounds devices={visibleDevices} trigger={fitBoundsTrigger} />
        <FlyToDevice deviceId={flyToDeviceId} devices={devices} />
        <MapNavigator action={mapAction} onActionHandled={onMapActionHandled} />
        {variant === "theater" && <MapTracker onMapStateChange={onMapStateChange} />}
        {variant === "theater" && controls.enableClustering && <ZoomWatcher onZoomChange={handleZoomChange} />}

        {variant === "theater" && controls.showTrafficCorridors &&
          TRAFFIC_CORRIDORS.map((path, index) => (
            <Polyline
              key={`corridor-${index}`}
              positions={path}
              pathOptions={{
                color: index % 2 === 0 ? "#00E0FF" : "#007BFF",
                weight: 4,
                opacity: 0.55,
                dashArray: "10 8",
              }}
            />
          ))}

        {controls.showCoverage &&
          visibleDevices
            .filter((d) => d.coverage && d.status === "active")
            .map((device) => (
              <Circle
                key={`cov-${device.id}`}
                center={device.coordinates}
                radius={device.coverage!}
                pathOptions={{
                  color: COVERAGE_COLOR[device.type],
                  fillColor: COVERAGE_COLOR[device.type],
                  fillOpacity: 0.05,
                  weight: 1,
                  dashArray: "4 4",
                }}
              />
            ))}

        {nonCctvItems.map((item) => {
          if ("devices" in item) {
            const cluster = item as DeviceCluster;
            return <ClusterMarker key={cluster.id} cluster={cluster} />;
          }

          const device = item as Device;
          return (
            <Marker
              key={device.id}
              position={device.coordinates}
              icon={createDeviceIcon(device.type, device.status, flyToDeviceId === device.id)}
              eventHandlers={{ click: () => setSelectedDevice(device) }}
            >
              {renderDevicePopup(device)}
            </Marker>
          );
        })}

        {visibleTypes.has("cctv") &&
          visibleDevices
            .filter((d) => d.type === "cctv")
            .map((device) => (
              <Marker
                key={device.id}
                position={device.coordinates}
                icon={
                  device.status === "active"
                    ? createScanIcon(selectedCameraId === device.id || flyToDeviceId === device.id)
                    : createDeviceIcon("cctv", device.status, selectedCameraId === device.id)
                }
                eventHandlers={{
                  click: () => {
                    if (device.status === "active" && onCameraSelect) onCameraSelect(device);
                  },
                }}
              >
                <Popup>
                  <div style={{ minWidth: 200, fontFamily: "sans-serif" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                      <p style={{ fontWeight: 700, fontSize: 13 }}>{device.name}</p>
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          padding: "2px 6px",
                          borderRadius: 99,
                          background: device.status === "active" ? "#10b98120" : "#6b728020",
                          color: device.status === "active" ? "#10b981" : "#6b7280",
                        }}
                      >
                        {device.status.toUpperCase()}
                      </span>
                    </div>
                    <p style={{ fontSize: 11, color: "#888", marginBottom: 10 }}>
                      CCTV · {device.coordinates[0].toFixed(4)}, {device.coordinates[1].toFixed(4)}
                    </p>
                    {device.status === "active" && onCameraSelect && (
                      <button
                        onClick={() => onCameraSelect(device)}
                        style={{
                          width: "100%",
                          padding: "8px 0",
                          borderRadius: 8,
                          border: "none",
                          background: "#a855f7",
                          color: "white",
                          fontWeight: 700,
                          fontSize: 12,
                          cursor: "pointer",
                        }}
                      >
                        Connect Feed
                      </button>
                    )}
                  </div>
                </Popup>
              </Marker>
            ))}

        {controls.showHeatmap &&
          showSignals &&
          signals.map((signal) => (
            <Circle
              key={`heat-${signal.id}`}
              center={signal.coordinates}
              radius={Math.max(120, signal.strength * 8)}
              pathOptions={{
                color: "transparent",
                fillColor:
                  signal.type === "wifi" ? "#0ea5e9" : signal.type === "bluetooth" ? "#8b5cf6" : "#ec4899",
                fillOpacity: Math.min(0.35, signal.strength / 250),
                weight: 0,
              }}
            />
          ))}

        {showSignals &&
          signals.map((signal) => (
            <CircleMarker
              key={signal.id}
              center={signal.coordinates}
              radius={4}
              fillColor={
                signal.type === "wifi" ? "#0ea5e9" : signal.type === "bluetooth" ? "#8b5cf6" : "#ec4899"
              }
              color="transparent"
              fillOpacity={0.85}
            >
              <Popup>
                <div style={{ fontSize: 12 }}>
                  <p style={{ fontWeight: 700, textTransform: "uppercase" }}>{signal.type} ping</p>
                  <p>Strength: {signal.strength}%</p>
                </div>
              </Popup>
            </CircleMarker>
          ))}
      </MapContainer>

      {!hideBuiltInOverlays && variant === "default" && (
        <>
          <div className="absolute left-1/2 top-4 z-[1000] flex -translate-x-1/2 items-center gap-2 rounded-full border border-purple-500/30 bg-black/80 px-4 py-1.5 backdrop-blur-md">
            <span className="h-2 w-2 animate-pulse rounded-full bg-purple-400" />
            <span className="text-[11px] font-bold uppercase tracking-widest text-purple-300">
              Scanning · {counts.cctv} cameras online
            </span>
          </div>

          <div className="absolute bottom-4 left-4 z-[1000] rounded-2xl border border-white/10 bg-black/80 p-4 shadow-xl backdrop-blur-md">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">IoT Fleet · click to toggle</p>
            <div className="space-y-1.5">
              {(["drone", "cctv", "sensor", "v2x", "radar", "traffic_light"] as DeviceType[]).map((type) => {
                const active = visibleTypes.has(type);
                const total = devices.filter((d) => d.type === type).length;
                const online = devices.filter((d) => d.type === type && d.status === "active").length;
                const label =
                  type === "v2x"
                    ? "V2X Node"
                    : type === "cctv"
                      ? "CCTV"
                      : type === "traffic_light"
                        ? "Traffic Light"
                        : type.charAt(0).toUpperCase() + type.slice(1);
                return (
                  <button
                    key={type}
                    onClick={() => toggleType(type)}
                    className="flex w-full items-center justify-between gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-white/5"
                    style={{ opacity: active ? 1 : 0.35 }}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full transition-all"
                        style={{
                          background: active ? COVERAGE_COLOR[type] : "#4b5563",
                          boxShadow: active ? `0 0 6px ${COVERAGE_COLOR[type]}` : "none",
                        }}
                      />
                      <span className="text-xs font-medium text-slate-200">{label}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold text-emerald-400">{online}</span>
                      <span className="text-[10px] text-slate-600">/</span>
                      <span className="text-[10px] text-slate-500">{total}</span>
                    </div>
                  </button>
                );
              })}
              <div className="my-1 h-px bg-white/10" />
              <button
                onClick={() => setLocalShowSignals((s) => !s)}
                className="flex w-full items-center justify-between gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-white/5"
                style={{ opacity: showSignals ? 1 : 0.35 }}
              >
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${showSignals ? "animate-pulse bg-cyan-400" : "bg-slate-600"}`} />
                  <span className="text-xs text-slate-300">Signal pings</span>
                </div>
              </button>
            </div>
          </div>

          <div className="absolute right-4 top-4 z-[1000] rounded-xl border border-white/10 bg-black/80 px-3 py-2 backdrop-blur-md">
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Total Assets</p>
            <p className="text-xl font-black text-white">{devices.length}</p>
            <p className="text-[10px] text-slate-500">
              {devices.filter((d) => d.status === "active").length} active ·{" "}
              {devices.filter((d) => d.status === "offline").length} offline
            </p>
          </div>
        </>
      )}

      <DeviceSidePanel device={selectedDevice} onClose={() => setSelectedDevice(null)} />
    </div>
  );
}
