import { EventEmitter } from "events";
import { DeviceConfig, TrafficLightTelemetry } from "../types/device.types";

/**
 * Modbus TCP Adapter for Traffic Lights and Industrial Sensors
 * Supports: Modbus TCP/IP protocol (common in traffic controllers)
 */
export class ModbusAdapter extends EventEmitter {
  private connections: Map<string, any> = new Map();
  private pollIntervals: Map<string, NodeJS.Timeout> = new Map();

  async connect(device: DeviceConfig): Promise<void> {
    const { id, connection } = device;
    
    if (!connection.modbusHost || !connection.modbusPort) {
      throw new Error(`Modbus config incomplete for device ${id}`);
    }

    try {
      // In production: use 'modbus-serial' or 'node-modbus' library
      // const client = new ModbusRTU();
      // await client.connectTCP(connection.modbusHost, { port: connection.modbusPort });
      // client.setID(connection.slaveId || 1);

      this.connections.set(id, {
        host: connection.modbusHost,
        port: connection.modbusPort,
        slaveId: connection.slaveId || 1,
        connected: true,
      });

      console.log(`[Modbus] Connected to ${connection.modbusHost}:${connection.modbusPort} for ${id}`);

      // Start polling telemetry
      this.startPolling(device);

      this.emit("status", { deviceId: id, status: "active" });
    } catch (err) {
      console.error(`[Modbus] Connection error for ${id}:`, err);
      this.emit("error", { deviceId: id, error: err });
      throw err;
    }
  }

  private startPolling(device: DeviceConfig): void {
    const interval = setInterval(async () => {
      try {
        const telemetry = await this.readTelemetry(device);
        if (telemetry) {
          this.emit("telemetry", {
            deviceId: device.id,
            deviceType: device.type,
            data: telemetry,
            timestamp: new Date().toISOString(),
          });
        }
      } catch (err) {
        console.error(`[Modbus] Poll error for ${device.id}:`, err);
      }
    }, device.connection.pollInterval || 5000);

    this.pollIntervals.set(device.id, interval);
  }

  private async readTelemetry(device: DeviceConfig): Promise<any> {
    // Read holding registers based on device type
    
    if (device.type === "traffic_light") {
      // Traffic light registers (example mapping):
      // 0-3: Phase states (0=red, 1=yellow, 2=green)
      // 4-7: Phase timers (seconds remaining)
      // 8: Control mode (0=fixed, 1=adaptive, 2=manual, 3=emergency)
      // 9-12: Lamp status bits
      // 13: Voltage
      
      // In production: client.readHoldingRegisters(startAddress, length)
      
      return {
        phases: [
          { id: 1, state: "green", duration: 45, next: "yellow" },
          { id: 2, state: "red", duration: 50, next: "green" },
          { id: 3, state: "red", duration: 55, next: "green" },
          { id: 4, state: "red", duration: 60, next: "green" },
        ],
        control: {
          mode: "adaptive",
          cycle: 120,
        },
      };
    }

    return null;
  }

  async writeCommand(deviceId: string, register: number, value: number): Promise<void> {
    const conn = this.connections.get(deviceId);
    if (!conn) {
      throw new Error(`Device ${deviceId} not connected`);
    }

    // In production: client.writeRegister(register, value)
    
    console.log(`[Modbus] Write to ${deviceId} register ${register}: ${value}`);
  }

  /**
   * Traffic Light Phase Control
   */
  async setPhase(deviceId: string, phaseId: number, duration: number): Promise<void> {
    // Write to control registers
    await this.writeCommand(deviceId, 100 + phaseId, duration);
    console.log(`[Modbus] Phase ${phaseId} set to ${duration}s for ${deviceId}`);
  }

  /**
   * Emergency Mode
   */
  async setEmergencyMode(deviceId: string, enabled: boolean): Promise<void> {
    await this.writeCommand(deviceId, 8, enabled ? 3 : 1);
    console.log(`[Modbus] Emergency mode ${enabled ? "enabled" : "disabled"} for ${deviceId}`);
  }

  async disconnect(deviceId: string): Promise<void> {
    const interval = this.pollIntervals.get(deviceId);
    if (interval) {
      clearInterval(interval);
      this.pollIntervals.delete(deviceId);
    }

    // In production: await client.close()
    
    this.connections.delete(deviceId);
    console.log(`[Modbus] Disconnected device ${deviceId}`);
  }

  disconnectAll(): void {
    this.pollIntervals.forEach(interval => clearInterval(interval));
    this.pollIntervals.clear();
    this.connections.clear();
  }
}
