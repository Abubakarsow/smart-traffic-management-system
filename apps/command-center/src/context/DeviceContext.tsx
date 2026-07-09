"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useSocket } from "./SocketContext";

export type DeviceType = "drone" | "cctv" | "sensor" | "v2x" | "radar" | "traffic_light";

export interface Device {
  id: string;
  name: string;
  type: DeviceType;
  status: "active" | "offline" | "maintenance" | "error";
  coordinates: [number, number]; // [lat, lng]
  battery?: number;
  coverage?: number; // radius in meters for map display
  lastSeen?: string;
  metadata?: {
    manufacturer?: string;
    model?: string;
    firmwareVersion?: string;
  };
}

export interface DroneTelemetry {
  deviceId: string;
  timestamp: string;
  position: {
    lat: number;
    lng: number;
    altitude: number;
  };
  velocity: {
    speed: number;
    heading: number;
    verticalSpeed: number;
  };
  battery: {
    percentage: number;
    voltage: number;
    current: number;
    temperature: number;
  };
  sensors: {
    signal: number;
    gps: {
      satellites: number;
      hdop: number;
    };
  };
  mission?: {
    id: string;
    status: "active" | "pending" | "complete" | "aborted";
    waypoint: number;
    eta: number;
  };
}

export interface SignalPing {
  id: string;
  type: "wifi" | "bluetooth" | "cellular";
  coordinates: [number, number];
  strength: number;
  timestamp: string;
}

interface DeviceContextType {
  devices: Device[];
  signals: SignalPing[];
  telemetry: Record<string, DroneTelemetry>;
  loading: boolean;
  error: string | null;
  addDevice: (device: Device) => void;
  removeDevice: (id: string) => void;
  refreshDevices: () => Promise<void>;
  sendCommand: (deviceId: string, command: any) => Promise<void>;
}

const DeviceContext = createContext<DeviceContextType | undefined>(undefined);

// IoT Manager API base URL
const IOT_MANAGER_URL = process.env.NEXT_PUBLIC_IOT_MANAGER_URL || "http://localhost:3006";


export function DeviceProvider({ children }: { children: React.ReactNode }) {
  const [devices, setDevices] = useState<Device[]>([]);
  const [signals, setSignals] = useState<SignalPing[]>([]);
  const [telemetry, setTelemetry] = useState<Record<string, DroneTelemetry>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { socket } = useSocket();

  // Fetch devices from IoT Manager API
  const fetchDevices = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`${IOT_MANAGER_URL}/api/devices`);
      if (!response.ok) {
        throw new Error(`Failed to fetch devices: ${response.statusText}`);
      }

      const data = await response.json();
      
      if (data.success && data.devices) {
        // Transform IoT Manager device format to frontend format
        const transformedDevices: Device[] = data.devices.map((device: any) => ({
          id: device.device_id || device.id,
          name: device.name,
          type: device.type,
          status: device.status,
          coordinates: device.metadata?.coordinates || [0, 0],
          battery: device.type === "drone" ? (device.battery?.percentage || 0) : undefined,
          coverage: device.metadata?.coverage,
          lastSeen: device.last_seen || device.lastSeen,
          metadata: device.metadata,
        }));

        setDevices(transformedDevices);
        console.log(`[DeviceContext] Loaded ${transformedDevices.length} devices from IoT Manager`);
      }
    } catch (err: any) {
      console.error("[DeviceContext] Failed to fetch devices:", err);
      setError(err.message);
      
      // Fallback to demo data if IoT Manager is not available
      console.warn("[DeviceContext] Falling back to demo devices");
      setDevices(FALLBACK_DEMO_DEVICES);
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchDevices();
  }, []);

  // Listen to real-time telemetry via WebSocket
  useEffect(() => {
    if (!socket) return;

    // Listen for IoT telemetry events from Kafka (via realtime-service)
    socket.on("iot-telemetry-drone", (data: DroneTelemetry) => {
      console.log("[DeviceContext] Received drone telemetry:", data.deviceId);
      
      setTelemetry(prev => ({
        ...prev,
        [data.deviceId]: data,
      }));

      // Update device position and battery from telemetry
      setDevices(prev => prev.map(device => {
        if (device.id === data.deviceId && device.type === "drone") {
          return {
            ...device,
            coordinates: [data.position.lat, data.position.lng],
            battery: data.battery.percentage,
            status: "active",
            lastSeen: data.timestamp,
          };
        }
        return device;
      }));
    });

    // Listen for IoT status changes
    socket.on("iot-status-changes", (data: any) => {
      console.log("[DeviceContext] Device status changed:", data.deviceId, data.status);
      
      setDevices(prev => prev.map(device => {
        if (device.id === data.deviceId) {
          return {
            ...device,
            status: data.status,
            lastSeen: data.timestamp,
          };
        }
        return device;
      }));
      
      // If this is a new connection/disconnection, refresh full device list
      if (data.status === "active" || data.status === "offline") {
        console.log("[DeviceContext] Device connection status changed, refreshing device list");
        setTimeout(() => fetchDevices(), 1000);
      }
    });

    // Listen for device registration events
    socket.on("device-registered", (data: any) => {
      console.log("[DeviceContext] New device registered:", data);
      fetchDevices(); // Refresh device list when new device is added
    });

    // Listen for device removed events  
    socket.on("device-removed", (data: any) => {
      console.log("[DeviceContext] Device removed:", data.deviceId);
      setDevices(prev => prev.filter(d => d.id !== data.deviceId));
    });

    // Listen for CCTV telemetry
    socket.on("iot-telemetry-cctv", (data: any) => {
      console.log("[DeviceContext] Received CCTV telemetry:", data.deviceId);
      // Update CCTV device status based on stream health
      setDevices(prev => prev.map(device => {
        if (device.id === data.deviceId && device.type === "cctv") {
          return {
            ...device,
            status: data.stream?.active ? "active" : "offline",
            lastSeen: data.timestamp,
          };
        }
        return device;
      }));
    });

    // Listen for sensor telemetry
    socket.on("iot-telemetry-sensor", (data: any) => {
      // Create signal pings from sensor readings
      if (data.readings) {
        const device = devices.find(d => d.id === data.deviceId);
        if (device) {
          setSignals(prev => [{
            id: `sensor-${data.deviceId}-${Date.now()}`,
            type: "cellular" as const,
            coordinates: device.coordinates,
            strength: Math.min(100, data.readings.vehicleCount || 0),
            timestamp: data.timestamp,
          }, ...prev].slice(0, 60));
        }
      }
    });

    // Listen for CV detections (keep existing functionality)
    socket.on("cv-detections", (data: any) => {
      if (data.type === "TELEMETRY") {
        setSignals(prev => [{
          id: `cv-${data.intersection_id}-${Date.now()}`,
          type: "cellular" as const,
          coordinates: [40.730610, -73.935242] as [number, number],
          strength: 100,
          timestamp: new Date().toISOString(),
        }, ...prev].slice(0, 50));
      }
    });

    return () => {
      socket.off("iot-telemetry-drone");
      socket.off("iot-status-changes");
      socket.off("iot-telemetry-cctv");
      socket.off("iot-telemetry-sensor");
      socket.off("cv-detections");
      socket.off("device-registered");
      socket.off("device-removed");
    };
  }, [socket, devices]);

  // Refresh devices every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchDevices();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  // Send command to device via IoT Manager API
  const sendCommand = async (deviceId: string, command: any) => {
    try {
      console.log(`[DeviceContext] Sending command to ${deviceId}:`, command);
      
      const response = await fetch(`${IOT_MANAGER_URL}/api/devices/${deviceId}/command`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(command),
      });

      if (!response.ok) {
        throw new Error(`Failed to send command: ${response.statusText}`);
      }

      const result = await response.json();
      console.log(`[DeviceContext] Command sent successfully:`, result);
    } catch (err: any) {
      console.error(`[DeviceContext] Failed to send command:`, err);
      throw err;
    }
  };

  const addDevice = (device: Device) => setDevices(prev => [...prev, device]);
  const removeDevice = (id: string) => setDevices(prev => prev.filter(d => d.id !== id));
  const refreshDevices = fetchDevices;

  return (
    <DeviceContext.Provider value={{ 
      devices, 
      signals, 
      telemetry,
      loading, 
      error, 
      addDevice, 
      removeDevice, 
      refreshDevices,
      sendCommand,
    }}>
      {children}
    </DeviceContext.Provider>
  );
}

export const useDevices = () => {
  const context = useContext(DeviceContext);
  if (context === undefined) throw new Error("useDevices must be used within a DeviceProvider");
  return context;
};

// Fallback demo devices (used when IoT Manager is not available)
const FALLBACK_DEMO_DEVICES: Device[] = [
  // ── New York ──
  { id: "drn-001", name: "Alpha UAV", type: "drone", status: "offline", coordinates: [40.7128, -74.0060], battery: 85, coverage: 400 },
  { id: "drn-002", name: "Bravo UAV", type: "drone", status: "offline", coordinates: [40.7489, -73.9680], battery: 72, coverage: 400 },
  { id: "drn-003", name: "Charlie UAV", type: "drone", status: "maintenance", coordinates: [40.7614, -73.9776], battery: 31, coverage: 400 },
  { id: "cam-101", name: "Times Square CCTV", type: "cctv", status: "offline", coordinates: [40.7580, -73.9855] },
  { id: "cam-102", name: "Broadway & 42nd CCTV", type: "cctv", status: "offline", coordinates: [40.7549, -73.9840] },
  { id: "cam-103", name: "Holland Tunnel CCTV", type: "cctv", status: "offline", coordinates: [40.7267, -74.0090] },
  { id: "cam-104", name: "Brooklyn Bridge CCTV", type: "cctv", status: "offline", coordinates: [40.7061, -73.9969] },
  { id: "sen-201", name: "Midtown Sensor Node", type: "sensor", status: "offline", coordinates: [40.7549, -73.9840], coverage: 200 },
  { id: "sen-202", name: "Lower Manhattan Sensor", type: "sensor", status: "offline", coordinates: [40.7074, -74.0113], coverage: 200 },
  { id: "v2x-301", name: "V2X Hub — 5th Ave", type: "v2x", status: "offline", coordinates: [40.7731, -73.9712], coverage: 300 },
  { id: "v2x-302", name: "V2X Hub — FDR Drive", type: "v2x", status: "offline", coordinates: [40.7282, -73.9742], coverage: 300 },
  { id: "rad-401", name: "Radar Node — JFK Approach", type: "radar", status: "offline", coordinates: [40.6413, -73.7781], coverage: 800 },

  // ── Boston ──
  { id: "drn-011", name: "Delta UAV", type: "drone", status: "offline", coordinates: [42.3601, -71.0589], battery: 90, coverage: 400 },
  { id: "cam-111", name: "Harbor Tunnel CCTV", type: "cctv", status: "offline", coordinates: [42.3554, -71.0501] },
  { id: "cam-112", name: "Fenway CCTV", type: "cctv", status: "offline", coordinates: [42.3467, -71.0972] },
  { id: "sen-211", name: "Back Bay Sensor", type: "sensor", status: "offline", coordinates: [42.3503, -71.0810], coverage: 200 },
  { id: "v2x-311", name: "V2X Hub — I-93", type: "v2x", status: "offline", coordinates: [42.3732, -71.0576], coverage: 300 },

  // ── Chicago ──
  { id: "drn-021", name: "Echo UAV", type: "drone", status: "offline", coordinates: [41.8781, -87.6298], battery: 65, coverage: 400 },
  { id: "cam-121", name: "O'Hare Gate CCTV", type: "cctv", status: "offline", coordinates: [41.9742, -87.9073] },
  { id: "cam-122", name: "Wacker Drive CCTV", type: "cctv", status: "offline", coordinates: [41.8858, -87.6181] },
  { id: "sen-221", name: "Loop Sensor Node", type: "sensor", status: "offline", coordinates: [41.8827, -87.6233], coverage: 200 },
  { id: "rad-421", name: "Radar Node — I-90", type: "radar", status: "offline", coordinates: [41.8500, -87.7500], coverage: 800 },

  // ── Seattle ──
  { id: "drn-031", name: "Foxtrot UAV", type: "drone", status: "offline", coordinates: [47.6062, -122.3321], battery: 55, coverage: 400 },
  { id: "cam-131", name: "Downtown Grid Node 42", type: "cctv", status: "offline", coordinates: [47.6097, -122.3331] },
  { id: "cam-132", name: "Pike Place CCTV", type: "cctv", status: "offline", coordinates: [47.6085, -122.3406] },
  { id: "sen-231", name: "Capitol Hill Sensor", type: "sensor", status: "offline", coordinates: [47.6253, -122.3222], coverage: 200 },
  { id: "v2x-331", name: "V2X Hub — I-5", type: "v2x", status: "offline", coordinates: [47.5951, -122.3317], coverage: 300 },
];
