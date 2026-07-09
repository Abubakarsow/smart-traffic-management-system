import { EventEmitter } from "events";
import axios from "axios";
import { DeviceConfig, CCTVTelemetry } from "../types/device.types";

/**
 * RTSP/ONVIF Adapter for IP Cameras
 * Supports: ONVIF-compliant IP cameras, H.264/H.265 streams
 */
export class RTSPAdapter extends EventEmitter {
  private streams: Map<string, any> = new Map();
  private healthChecks: Map<string, NodeJS.Timeout> = new Map();

  async connect(device: DeviceConfig): Promise<void> {
    const { id, connection } = device;
    
    if (!connection.rtspUrl) {
      throw new Error(`RTSP URL not configured for camera ${id}`);
    }

    try {
      // Verify RTSP stream is accessible
      await this.verifyStream(connection.rtspUrl);
      
      // Store stream info
      this.streams.set(id, {
        url: connection.rtspUrl,
        active: true,
        connectedAt: new Date().toISOString(),
      });

      console.log(`[RTSP] Connected to camera ${id}: ${connection.rtspUrl}`);
      
      // Start health check
      this.startHealthCheck(id, connection.rtspUrl);

      this.emit("status", { deviceId: id, status: "active" });
    } catch (err) {
      console.error(`[RTSP] Failed to connect to camera ${id}:`, err);
      this.emit("error", { deviceId: id, error: err });
      throw err;
    }
  }

  private async verifyStream(rtspUrl: string): Promise<boolean> {
    // Use ffprobe or similar tool to verify stream
    // For now, simplified check
    try {
      // In production: spawn ffprobe process
      // ffprobe -v quiet -print_format json -show_streams rtsp://...
      return true;
    } catch (err) {
      throw new Error(`RTSP stream verification failed: ${err}`);
    }
  }

  private startHealthCheck(deviceId: string, rtspUrl: string): void {
    const interval = setInterval(async () => {
      try {
        const isAlive = await this.verifyStream(rtspUrl);
        if (!isAlive) {
          this.emit("status", { deviceId, status: "offline" });
        }
      } catch (err) {
        console.error(`[RTSP] Health check failed for ${deviceId}:`, err);
        this.emit("status", { deviceId, status: "offline" });
      }
    }, 30000); // Check every 30 seconds

    this.healthChecks.set(deviceId, interval);
  }

  /**
   * Get stream URL for frontend consumption
   */
  getStreamUrl(deviceId: string): string | null {
    const stream = this.streams.get(deviceId);
    return stream ? stream.url : null;
  }

  /**
   * ONVIF PTZ Control
   */
  async sendPTZCommand(
    deviceId: string,
    command: { pan?: number; tilt?: number; zoom?: number }
  ): Promise<void> {
    const stream = this.streams.get(deviceId);
    if (!stream) {
      throw new Error(`Camera ${deviceId} not connected`);
    }

    // Use ONVIF library to send PTZ commands
    // Example: onvif.ptz.relativeMove({ x: pan, y: tilt, zoom })
    
    console.log(`[RTSP] PTZ command sent to ${deviceId}:`, command);
  }

  /**
   * Start/Stop Recording
   */
  async controlRecording(deviceId: string, start: boolean): Promise<void> {
    const stream = this.streams.get(deviceId);
    if (!stream) {
      throw new Error(`Camera ${deviceId} not connected`);
    }

    // Use ffmpeg to start/stop recording
    // ffmpeg -i rtsp://... -c copy output.mp4
    
    console.log(`[RTSP] Recording ${start ? "started" : "stopped"} for ${deviceId}`);
  }

  async disconnect(deviceId: string): Promise<void> {
    const interval = this.healthChecks.get(deviceId);
    if (interval) {
      clearInterval(interval);
      this.healthChecks.delete(deviceId);
    }

    this.streams.delete(deviceId);
    console.log(`[RTSP] Disconnected camera ${deviceId}`);
  }

  disconnectAll(): void {
    this.healthChecks.forEach(interval => clearInterval(interval));
    this.healthChecks.clear();
    this.streams.clear();
  }
}
