import mqtt, { MqttClient } from "mqtt";
import { EventEmitter } from "events";
import { DeviceConfig } from "../types/device.types";

/**
 * MQTT Adapter for IoT devices
 * Supports: Sensors, V2X hubs, some traffic lights
 */
export class MQTTAdapter extends EventEmitter {
  private clients: Map<string, MqttClient> = new Map();

  async connect(device: DeviceConfig): Promise<void> {
    const { id, connection } = device;
    
    if (!connection.broker || !connection.topic) {
      throw new Error(`MQTT config incomplete for device ${id}`);
    }

    const client = mqtt.connect(connection.broker, {
      username: connection.username,
      password: connection.password,
      clientId: `stms-${id}`,
      clean: true,
      reconnectPeriod: 5000,
    });

    client.on("connect", () => {
      console.log(`[MQTT] Connected to ${connection.broker} for device ${id}`);
      client.subscribe(connection.topic!, (err) => {
        if (err) {
          console.error(`[MQTT] Subscription error for ${id}:`, err);
        }
      });
    });

    client.on("message", (topic, payload) => {
      try {
        const data = JSON.parse(payload.toString());
        this.emit("telemetry", {
          deviceId: id,
          deviceType: device.type,
          data,
          timestamp: new Date().toISOString(),
        });
      } catch (err) {
        console.error(`[MQTT] Parse error for device ${id}:`, err);
      }
    });

    client.on("error", (err) => {
      console.error(`[MQTT] Connection error for ${id}:`, err);
      this.emit("error", { deviceId: id, error: err });
    });

    client.on("offline", () => {
      console.warn(`[MQTT] Device ${id} went offline`);
      this.emit("status", { deviceId: id, status: "offline" });
    });

    this.clients.set(id, client);
  }

  async disconnect(deviceId: string): Promise<void> {
    const client = this.clients.get(deviceId);
    if (client) {
      await client.endAsync();
      this.clients.delete(deviceId);
      console.log(`[MQTT] Disconnected device ${deviceId}`);
    }
  }

  async sendCommand(deviceId: string, topic: string, payload: any): Promise<void> {
    const client = this.clients.get(deviceId);
    if (!client) {
      throw new Error(`Device ${deviceId} not connected`);
    }

    client.publish(topic, JSON.stringify(payload), { qos: 1 });
    console.log(`[MQTT] Command sent to ${deviceId} on ${topic}`);
  }

  disconnectAll(): void {
    this.clients.forEach((client, id) => {
      client.end();
    });
    this.clients.clear();
  }
}
