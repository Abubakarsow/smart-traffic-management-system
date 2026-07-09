// IoT Device Type Definitions

export type DeviceType = "drone" | "cctv" | "sensor" | "v2x" | "radar" | "traffic_light";
export type DeviceStatus = "active" | "offline" | "maintenance" | "error";
export type Protocol = "mqtt" | "http" | "websocket" | "rtsp" | "mavlink" | "modbus";

export interface DeviceConfig {
  id: string;
  name: string;
  type: DeviceType;
  protocol: Protocol;
  connection: ConnectionConfig;
  metadata: DeviceMetadata;
  enabled: boolean;
  lastSeen?: string;
  status: DeviceStatus;
}

export interface ConnectionConfig {
  // MQTT
  broker?: string;
  topic?: string;
  username?: string;
  password?: string;
  
  // HTTP/REST API
  endpoint?: string;
  apiKey?: string;
  pollInterval?: number; // ms
  
  // WebSocket
  wsUrl?: string;
  
  // RTSP (IP Cameras)
  rtspUrl?: string;
  
  // MAVLink (Drones)
  mavlinkPort?: number;
  vehicleId?: number;
  
  // Modbus (Traffic Lights, Sensors)
  modbusHost?: string;
  modbusPort?: number;
  slaveId?: number;
}

export interface DeviceMetadata {
  coordinates: [number, number]; // [lat, lng]
  coverage?: number; // radius in meters
  manufacturer?: string;
  model?: string;
  firmwareVersion?: string;
  installDate?: string;
  location?: string;
}

// ── Telemetry Data Structures ────────────────────────────────────────────────

export interface DroneTelemetry {
  deviceId: string;
  timestamp: string;
  position: {
    lat: number;
    lng: number;
    altitude: number; // meters
  };
  velocity: {
    speed: number; // km/h
    heading: number; // degrees
    verticalSpeed: number; // m/s
  };
  battery: {
    percentage: number;
    voltage: number;
    current: number;
    temperature: number;
  };
  sensors: {
    signal: number; // percentage
    gps: {
      satellites: number;
      hdop: number;
    };
    imu: {
      roll: number;
      pitch: number;
      yaw: number;
    };
  };
  mission?: {
    id: string;
    status: "active" | "pending" | "complete" | "aborted";
    waypoint: number;
    eta: number; // seconds
  };
}

export interface CCTVTelemetry {
  deviceId: string;
  timestamp: string;
  stream: {
    active: boolean;
    url: string;
    resolution: string;
    fps: number;
    bitrate: number;
  };
  detections: Array<{
    type: "vehicle" | "person" | "bicycle" | "motorcycle" | "bus" | "truck";
    confidence: number;
    bbox: { x: number; y: number; w: number; h: number };
    tracking_id?: string;
  }>;
  analytics: {
    vehicleCount: number;
    peopleCount: number;
    congestionLevel: number; // 0-100
  };
  health: {
    temperature: number;
    uptime: number;
    storage: {
      used: number;
      total: number;
    };
  };
}

export interface SensorTelemetry {
  deviceId: string;
  timestamp: string;
  type: "traffic_flow" | "environmental" | "occupancy" | "incident";
  readings: {
    vehicleCount?: number;
    speed?: number; // km/h average
    occupancy?: number; // percentage
    temperature?: number;
    humidity?: number;
    airQuality?: {
      pm25: number;
      pm10: number;
      co2: number;
    };
    noise?: number; // dB
  };
  status: {
    calibrated: boolean;
    lastCalibration?: string;
  };
}

export interface TrafficLightTelemetry {
  deviceId: string;
  timestamp: string;
  intersection: {
    id: string;
    name: string;
  };
  phases: Array<{
    id: number;
    state: "red" | "yellow" | "green";
    duration: number; // seconds remaining
    next: "red" | "yellow" | "green";
  }>;
  control: {
    mode: "fixed" | "adaptive" | "manual" | "emergency";
    cycle: number; // total cycle time in seconds
  };
  health: {
    lampStatus: Array<{
      position: string;
      operational: boolean;
      brightness: number; // percentage
    }>;
    communicationQuality: number;
    voltage: number;
  };
}

export interface V2XTelemetry {
  deviceId: string;
  timestamp: string;
  network: {
    connectedVehicles: number;
    messagesPerSecond: number;
    averageLatency: number; // ms
  };
  broadcast: {
    signalPower: number; // dBm
    range: number; // meters
  };
  data: {
    speedAdvisories: number;
    hazardWarnings: number;
    trafficUpdates: number;
  };
}

export interface RadarTelemetry {
  deviceId: string;
  timestamp: string;
  targets: Array<{
    id: string;
    range: number; // meters
    azimuth: number; // degrees
    speed: number; // km/h
    classification: "vehicle" | "pedestrian" | "bicycle" | "unknown";
  }>;
  coverage: {
    azimuthRange: [number, number]; // [min, max] degrees
    rangeMax: number; // meters
    resolution: number; // meters
  };
  health: {
    temperature: number;
    transmitPower: number;
    receiveSensitivity: number;
  };
}

// ── Commands ──────────────────────────────────────────────────────────────────

export interface DroneCommand {
  deviceId: string;
  command: "takeoff" | "land" | "rtb" | "goto" | "hold" | "emergency";
  params?: {
    altitude?: number;
    waypoint?: { lat: number; lng: number; alt: number };
    speed?: number;
  };
}

export interface TrafficLightCommand {
  deviceId: string;
  command: "set_phase" | "emergency_mode" | "adaptive_mode" | "manual_override";
  params?: {
    phaseId?: number;
    duration?: number;
    priority?: "emergency" | "transit" | "normal";
  };
}

export interface CCTVCommand {
  deviceId: string;
  command: "pan" | "tilt" | "zoom" | "preset" | "start_recording" | "stop_recording";
  params?: {
    angle?: number;
    zoom?: number;
    presetId?: number;
  };
}
