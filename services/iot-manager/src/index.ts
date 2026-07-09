import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { Kafka } from "kafkajs";
import { Pool } from "pg";
import { createClient } from "redis";
import { IoTDeviceManager } from "./DeviceManager";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const port = process.env.PORT || 3006;

// Kafka Producer
const kafka = new Kafka({
  clientId: "iot-manager",
  brokers: [process.env.KAFKA_BROKERS || "localhost:9092"],
});

const producer = kafka.producer();

// PostgreSQL
const pgPool = new Pool({
  connectionString: process.env.DATABASE_URL || "postgresql://stms_admin:stms_password@localhost:5432/stms_core",
});

// Redis
const redisClient = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",
});

// Initialize IoT Device Manager
const deviceManager = new IoTDeviceManager(producer, pgPool, redisClient);

// ── API Routes ─────────────────────────────────────────────────────────────────

/**
 * Register a new IoT device
 */
app.post("/api/devices/register", async (req, res) => {
  try {
    const device = await deviceManager.registerDevice(req.body);
    res.json({ success: true, device });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

/**
 * Get all registered devices
 */
app.get("/api/devices", async (req, res) => {
  try {
    const devices = await deviceManager.getDevices();
    res.json({ success: true, devices });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * Get device by ID
 */
app.get("/api/devices/:id", async (req, res) => {
  try {
    const device = await deviceManager.getDevice(req.params.id);
    if (!device) {
      return res.status(404).json({ success: false, error: "Device not found" });
    }
    res.json({ success: true, device });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * Update device configuration
 */
app.put("/api/devices/:id", async (req, res) => {
  try {
    const device = await deviceManager.updateDevice(req.params.id, req.body);
    res.json({ success: true, device });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

/**
 * Connect to device
 */
app.post("/api/devices/:id/connect", async (req, res) => {
  try {
    await deviceManager.connectDevice(req.params.id);
    res.json({ success: true, message: "Device connected" });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

/**
 * Disconnect from device
 */
app.post("/api/devices/:id/disconnect", async (req, res) => {
  try {
    await deviceManager.disconnectDevice(req.params.id);
    res.json({ success: true, message: "Device disconnected" });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

/**
 * Send command to device
 */
app.post("/api/devices/:id/command", async (req, res) => {
  try {
    await deviceManager.sendCommand(req.params.id, req.body);
    res.json({ success: true, message: "Command sent" });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

/**
 * Get device telemetry
 */
app.get("/api/devices/:id/telemetry", async (req, res) => {
  try {
    const telemetry = await deviceManager.getTelemetry(req.params.id);
    res.json({ success: true, telemetry });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * Bulk connect devices
 */
app.post("/api/devices/bulk/connect", async (req, res) => {
  try {
    await deviceManager.connectAll();
    res.json({ success: true, message: "All devices connected" });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * Health check
 */
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "iot-manager",
    timestamp: new Date().toISOString(),
    connections: {
      kafka: producer ? "connected" : "disconnected",
      postgres: pgPool ? "connected" : "disconnected",
      redis: redisClient.isOpen ? "connected" : "disconnected",
    },
  });
});

// ── Startup ────────────────────────────────────────────────────────────────────

async function start() {
  try {
    // Connect Kafka
    await producer.connect();
    console.log("[Kafka] Producer connected");

    // Connect Redis
    await redisClient.connect();
    console.log("[Redis] Connected");

    // Test PostgreSQL
    await pgPool.query("SELECT NOW()");
    console.log("[PostgreSQL] Connected");

    // Initialize device manager
    await deviceManager.initialize();
    console.log("[IoT Manager] Device manager initialized");

    // Start server
    app.listen(port, () => {
      console.log(`[IoT Manager] Service running on port ${port}`);
      console.log(`[IoT Manager] Ready to manage real IoT devices`);
    });
  } catch (err) {
    console.error("[IoT Manager] Startup failed:", err);
    process.exit(1);
  }
}

// ── Graceful Shutdown ──────────────────────────────────────────────────────────

process.on("SIGTERM", async () => {
  console.log("[IoT Manager] SIGTERM received, shutting down gracefully");
  await deviceManager.disconnectAll();
  await producer.disconnect();
  await redisClient.quit();
  await pgPool.end();
  process.exit(0);
});

start();
