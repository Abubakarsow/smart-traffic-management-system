import { Producer } from "kafkajs";
import { Pool } from "pg";
import { RedisClientType } from "redis";
import { MQTTAdapter } from "./protocols/MQTTAdapter";
import { MAVLinkAdapter } from "./protocols/MAVLinkAdapter";
import { RTSPAdapter } from "./protocols/RTSPAdapter";
import { ModbusAdapter } from "./protocols/ModbusAdapter";
import { DeviceConfig, Protocol } from "./types/device.types";

/**
 * IoT Device Manager
 * Orchestrates all protocol adapters and manages device lifecycle
 */
export class IoTDeviceManager {
  private devices: Map<string, DeviceConfig> = new Map();
  
  // Protocol adapters
  private mqttAdapter: MQTTAdapter;
  private mavlinkAdapter: MAVLinkAdapter;
  private rtspAdapter: RTSPAdapter;
  private modbusAdapter: ModbusAdapter;

  constructor(
    private kafkaProducer: Producer,
    private pgPool: Pool,
    private redisClient: RedisClientType
  ) {
    this.mqttAdapter = new MQTTAdapter();
    this.mavlinkAdapter = new MAVLinkAdapter();
    this.rtspAdapter = new RTSPAdapter();
    this.modbusAdapter = new ModbusAdapter();

    this.setupAdapterListeners();
  }

  /**
   * Set up event listeners for all adapters
   */
  private setupAdapterListeners(): void {
    const adapters = [
      this.mqttAdapter,
      this.mavlinkAdapter,
      this.rtspAdapter,
      this.modbusAdapter,
    ];

    adapters.forEach((adapter) => {
      // Telemetry received
      adapter.on("telemetry", async (data) => {
        await this.handleTelemetry(data);
      });

      // Device status changed
      adapter.on("status", async (data) => {
        await this.updateDeviceStatus(data.deviceId, data.status);
      });

      // Error occurred
      adapter.on("error", (data) => {
        console.error(`[DeviceManager] Error from ${data.deviceId}:`, data.error);
      });

      // Heartbeat
      adapter.on("heartbeat", async (data) => {
        await this.updateLastSeen(data.deviceId);
      });
    });
  }

  /**
   * Initialize: Load devices from database and connect
   */
  async initialize(): Promise<void> {
    console.log("[DeviceManager] Loading devices from database...");
    
    const result = await this.pgPool.query(
      "SELECT * FROM iot_devices WHERE enabled = true"
    );

    for (const row of result.rows) {
      const device: DeviceConfig = {
        id: row.device_id,
        name: row.name,
        type: row.type,
        protocol: row.protocol,
        connection: JSON.parse(row.connection_config),
        metadata: JSON.parse(row.metadata),
        enabled: row.enabled,
        status: row.status,
        lastSeen: row.last_seen,
      };

      this.devices.set(device.id, device);
    }

    console.log(`[DeviceManager] Loaded ${this.devices.size} devices`);

    // Auto-connect enabled devices
    await this.connectAll();
  }

  /**
   * Register a new device
   */
  async registerDevice(config: DeviceConfig): Promise<DeviceConfig> {
    // Validate
    if (!config.id || !config.type || !config.protocol) {
      throw new Error("Invalid device configuration");
    }

    // Store in database
    await this.pgPool.query(
      `INSERT INTO iot_devices 
       (device_id, name, type, protocol, connection_config, metadata, enabled, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
       ON CONFLICT (device_id) DO UPDATE SET
         name = $2, type = $3, protocol = $4, connection_config = $5, metadata = $6, enabled = $7, updated_at = NOW()`,
      [
        config.id,
        config.name,
        config.type,
        config.protocol,
        JSON.stringify(config.connection),
        JSON.stringify(config.metadata),
        config.enabled !== false,
        config.status || "offline",
      ]
    );

    this.devices.set(config.id, config);
    console.log(`[DeviceManager] Registered device: ${config.id} (${config.type})`);

    return config;
  }

  /**
   * Connect to a device
   */
  async connectDevice(deviceId: string): Promise<void> {
    const device = this.devices.get(deviceId);
    if (!device) {
      throw new Error(`Device ${deviceId} not found`);
    }

    if (!device.enabled) {
      throw new Error(`Device ${deviceId} is disabled`);
    }

    console.log(`[DeviceManager] Connecting to ${deviceId} via ${device.protocol}...`);

    try {
      switch (device.protocol) {
        case "mqtt":
          await this.mqttAdapter.connect(device);
          break;
        case "mavlink":
          await this.mavlinkAdapter.connect(device);
          break;
        case "rtsp":
          await this.rtspAdapter.connect(device);
          break;
        case "modbus":
          await this.modbusAdapter.connect(device);
          break;
        default:
          throw new Error(`Unsupported protocol: ${device.protocol}`);
      }

      await this.updateDeviceStatus(deviceId, "active");
      console.log(`[DeviceManager] Connected to ${deviceId}`);
    } catch (err) {
      await this.updateDeviceStatus(deviceId, "error");
      throw err;
    }
  }

  /**
   * Disconnect from a device
   */
  async disconnectDevice(deviceId: string): Promise<void> {
    const device = this.devices.get(deviceId);
    if (!device) {
      throw new Error(`Device ${deviceId} not found`);
    }

    console.log(`[DeviceManager] Disconnecting from ${deviceId}...`);

    switch (device.protocol) {
      case "mqtt":
        await this.mqttAdapter.disconnect(deviceId);
        break;
      case "mavlink":
        await this.mavlinkAdapter.disconnect(deviceId);
        break;
      case "rtsp":
        await this.rtspAdapter.disconnect(deviceId);
        break;
      case "modbus":
        await this.modbusAdapter.disconnect(deviceId);
        break;
    }

    await this.updateDeviceStatus(deviceId, "offline");
    console.log(`[DeviceManager] Disconnected from ${deviceId}`);
  }

  /**
   * Connect to all enabled devices
   */
  async connectAll(): Promise<void> {
    const devices = Array.from(this.devices.values()).filter((d) => d.enabled);
    console.log(`[DeviceManager] Connecting to ${devices.length} devices...`);

    await Promise.allSettled(
      devices.map((device) => this.connectDevice(device.id))
    );
  }

  /**
   * Disconnect from all devices
   */
  async disconnectAll(): Promise<void> {
    console.log("[DeviceManager] Disconnecting all devices...");

    this.mqttAdapter.disconnectAll();
    this.mavlinkAdapter.disconnectAll();
    this.rtspAdapter.disconnectAll();
    this.modbusAdapter.disconnectAll();

    for (const [deviceId] of this.devices) {
      await this.updateDeviceStatus(deviceId, "offline");
    }
  }

  /**
   * Send command to device
   */
  async sendCommand(deviceId: string, command: any): Promise<void> {
    const device = this.devices.get(deviceId);
    if (!device) {
      throw new Error(`Device ${deviceId} not found`);
    }

    console.log(`[DeviceManager] Sending command to ${deviceId}:`, command);

    // Route command to appropriate adapter
    switch (device.protocol) {
      case "mqtt":
        await this.mqttAdapter.sendCommand(
          deviceId,
          device.connection.topic + "/cmd",
          command
        );
        break;
      case "mavlink":
        await this.mavlinkAdapter.sendCommand(deviceId, command);
        break;
      case "modbus":
        // Handle traffic light commands
        if (command.command === "set_phase") {
          await this.modbusAdapter.setPhase(
            deviceId,
            command.params.phaseId,
            command.params.duration
          );
        }
        break;
      default:
        throw new Error(`Command not supported for protocol: ${device.protocol}`);
    }
  }

  /**
   * Handle incoming telemetry
   */
  private async handleTelemetry(data: any): Promise<void> {
    const { deviceId, deviceType, data: telemetry, timestamp } = data;

    // Store in Redis (live cache)
    await this.redisClient.setEx(
      `telemetry:${deviceId}`,
      300, // 5 minutes TTL
      JSON.stringify({ ...telemetry, timestamp })
    );

    // Store in TimescaleDB
    await this.storeTelemetry(deviceId, deviceType, telemetry, timestamp);

    // Publish to Kafka for real-time processing
    await this.kafkaProducer.send({
      topic: `iot-telemetry-${deviceType}`,
      messages: [
        {
          key: deviceId,
          value: JSON.stringify({ deviceId, deviceType, ...telemetry, timestamp }),
        },
      ],
    });

    // Update last seen
    await this.updateLastSeen(deviceId);
  }

  /**
   * Store telemetry in TimescaleDB
   */
  private async storeTelemetry(
    deviceId: string,
    deviceType: string,
    telemetry: any,
    timestamp: string
  ): Promise<void> {
    try {
      await this.pgPool.query(
        `INSERT INTO iot_telemetry (device_id, device_type, telemetry_data, timestamp)
         VALUES ($1, $2, $3, $4)`,
        [deviceId, deviceType, JSON.stringify(telemetry), timestamp]
      );
    } catch (err) {
      console.error(`[DeviceManager] Failed to store telemetry for ${deviceId}:`, err);
    }
  }

  /**
   * Update device status
   */
  private async updateDeviceStatus(deviceId: string, status: string): Promise<void> {
    await this.pgPool.query(
      "UPDATE iot_devices SET status = $1, updated_at = NOW() WHERE device_id = $2",
      [status, deviceId]
    );

    const device = this.devices.get(deviceId);
    if (device) {
      device.status = status as any;
    }

    // Publish status change
    await this.kafkaProducer.send({
      topic: "iot-status-changes",
      messages: [
        {
          key: deviceId,
          value: JSON.stringify({ deviceId, status, timestamp: new Date().toISOString() }),
        },
      ],
    });
  }

  /**
   * Update last seen timestamp
   */
  private async updateLastSeen(deviceId: string): Promise<void> {
    const now = new Date().toISOString();
    await this.pgPool.query(
      "UPDATE iot_devices SET last_seen = $1 WHERE device_id = $2",
      [now, deviceId]
    );

    const device = this.devices.get(deviceId);
    if (device) {
      device.lastSeen = now;
    }
  }

  /**
   * Get all devices
   */
  async getDevices(): Promise<DeviceConfig[]> {
    return Array.from(this.devices.values());
  }

  /**
   * Get device by ID
   */
  async getDevice(deviceId: string): Promise<DeviceConfig | undefined> {
    return this.devices.get(deviceId);
  }

  /**
   * Update device configuration
   */
  async updateDevice(deviceId: string, updates: Partial<DeviceConfig>): Promise<DeviceConfig> {
    const device = this.devices.get(deviceId);
    if (!device) {
      throw new Error(`Device ${deviceId} not found`);
    }

    const updated = { ...device, ...updates };
    
    await this.pgPool.query(
      `UPDATE iot_devices SET
         name = $1, connection_config = $2, metadata = $3, enabled = $4, updated_at = NOW()
       WHERE device_id = $5`,
      [
        updated.name,
        JSON.stringify(updated.connection),
        JSON.stringify(updated.metadata),
        updated.enabled,
        deviceId,
      ]
    );

    this.devices.set(deviceId, updated);
    return updated;
  }

  /**
   * Get latest telemetry from Redis
   */
  async getTelemetry(deviceId: string): Promise<any> {
    const cached = await this.redisClient.get(`telemetry:${deviceId}`);
    if (cached) {
      return JSON.parse(cached);
    }

    // Fallback to database
    const result = await this.pgPool.query(
      `SELECT telemetry_data, timestamp FROM iot_telemetry
       WHERE device_id = $1
       ORDER BY timestamp DESC
       LIMIT 1`,
      [deviceId]
    );

    return result.rows[0] || null;
  }
}
