# Real IoT Device Integration Guide

Complete guide for connecting real physical devices to the Smart Traffic Management System.

## Overview

The STMS platform supports real-world IoT devices through the **IoT Manager** service, which provides protocol adapters for:

- ✈️ **Drones** (MAVLink, DJI SDK)
- 📹 **IP Cameras** (RTSP, ONVIF)
- 🚦 **Traffic Lights** (Modbus TCP, NTCIP)
- 📡 **Traffic Sensors** (MQTT, HTTP)
- 🔗 **V2X Hubs** (MQTT, DSRC)
- 📊 **Radar Systems** (HTTP REST API)

---

## Architecture

```
Real Devices → Protocol Adapters → IoT Manager → Kafka → Services → Frontend
```

### Components

1. **Protocol Adapters** - Native communication with devices
2. **Device Manager** - Lifecycle management and telemetry routing
3. **TimescaleDB** - Time-series telemetry storage
4. **Kafka** - Real-time event streaming
5. **Redis** - Live telemetry caching
6. **Realtime Service** - WebSocket broadcasting to frontend

---

## Quick Start

### 1. Start Infrastructure

```bash
# Start all services
docker-compose up -d

# Verify IoT Manager is running
curl http://localhost:3006/health
```

### 2. Initialize Database Schema

```bash
docker exec -i stms-timescaledb psql -U stms_admin -d stms_core < services/iot-manager/schema.sql
```

### 3. Register Your First Device

```bash
curl -X POST http://localhost:3006/api/devices/register \
  -H "Content-Type: application/json" \
  -d '{
    "id": "my-drone-001",
    "name": "My First Drone",
    "type": "drone",
    "protocol": "mavlink",
    "connection": {
      "mavlinkPort": 14550,
      "vehicleId": 1
    },
    "metadata": {
      "coordinates": [40.7128, -74.0060],
      "coverage": 400
    },
    "enabled": true
  }'
```

### 4. Connect Device

```bash
curl -X POST http://localhost:3006/api/devices/my-drone-001/connect
```

### 5. View Telemetry

```bash
# Get latest telemetry
curl http://localhost:3006/api/devices/my-drone-001/telemetry

# Watch Kafka stream
docker exec stms-kafka kafka-console-consumer \
  --bootstrap-server localhost:9092 \
  --topic iot-telemetry-drone \
  --from-beginning
```

---

## Device-Specific Integration

### 1. Drones (MAVLink)

#### Supported Hardware
- DJI Matrice series (via MAVLink adapter)
- PX4-based drones
- ArduPilot drones
- Parrot ANAFI AI
- Autel Robotics EVO series

#### Connection Setup

**Option A: Direct UDP Connection**
```json
{
  "protocol": "mavlink",
  "connection": {
    "mavlinkPort": 14550,
    "vehicleId": 1
  }
}
```

**Option B: Ground Control Station Relay**
```bash
# Forward MAVLink from GCS to IoT Manager
mavproxy.py --master=/dev/ttyUSB0 --out=udp:localhost:14550
```

#### Telemetry Data
- Position (GPS lat/lng/alt)
- Velocity (speed, heading, vertical speed)
- Battery (voltage, current, percentage, temperature)
- Attitude (roll, pitch, yaw)
- Mission status

#### Commands
```bash
# Takeoff
curl -X POST http://localhost:3006/api/devices/drn-001/command \
  -d '{"command": "takeoff", "params": {"altitude": 50}}'

# Navigate to waypoint
curl -X POST http://localhost:3006/api/devices/drn-001/command \
  -d '{"command": "goto", "params": {"lat": 40.7580, "lng": -73.9855, "alt": 100}}'

# Return to base
curl -X POST http://localhost:3006/api/devices/drn-001/command \
  -d '{"command": "rtb"}'

# Emergency stop
curl -X POST http://localhost:3006/api/devices/drn-001/command \
  -d '{"command": "emergency"}'
```

---

### 2. IP Cameras (RTSP/ONVIF)

#### Supported Hardware
- Axis Communications (all ONVIF models)
- Hikvision IP cameras
- Dahua cameras
- Bosch security cameras
- Hanwha Techwin (Samsung)

#### Connection Setup

```json
{
  "protocol": "rtsp",
  "connection": {
    "rtspUrl": "rtsp://admin:password@192.168.1.100:554/stream1",
    "endpoint": "http://192.168.1.100/onvif/device_service",
    "username": "admin",
    "password": "your-password"
  }
}
```

#### Discovery
```bash
# Auto-discover ONVIF cameras on network
npm install -g onvif-discovery
onvif-discovery
```

#### Stream Access
- Live stream accessible via `rtspUrl`
- Can be consumed by CV engine (FFmpeg, GStreamer, OpenCV)
- Forwarded to frontend via HLS/DASH transcoding

#### PTZ Control
```bash
# Pan camera
curl -X POST http://localhost:3006/api/devices/cam-101/command \
  -d '{"command": "pan", "params": {"angle": 45}}'

# Zoom in
curl -X POST http://localhost:3006/api/devices/cam-101/command \
  -d '{"command": "zoom", "params": {"zoom": 2.0}}'
```

---

### 3. Traffic Lights (Modbus TCP)

#### Supported Hardware
- Econolite ASC/3
- Siemens M50/M60
- McCain ATC
- PEEK TrafficVision
- Intelight MaxTime

#### Connection Setup

```json
{
  "protocol": "modbus",
  "connection": {
    "modbusHost": "192.168.1.50",
    "modbusPort": 502,
    "slaveId": 1,
    "pollInterval": 2000
  }
}
```

#### Register Mapping
Configure register addresses based on your controller model:

```javascript
// Econolite ASC/3 example
const REGISTER_MAP = {
  PHASE_1_STATE: 0,
  PHASE_1_TIMER: 4,
  CONTROL_MODE: 8,
  LAMP_STATUS: 9,
  VOLTAGE: 13
};
```

#### Commands
```bash
# Set green phase for 60 seconds
curl -X POST http://localhost:3006/api/devices/tls-001/command \
  -d '{"command": "set_phase", "params": {"phaseId": 1, "duration": 60}}'

# Emergency vehicle priority
curl -X POST http://localhost:3006/api/devices/tls-001/command \
  -d '{"command": "emergency_mode", "params": {"priority": "emergency"}}'

# Adaptive control
curl -X POST http://localhost:3006/api/devices/tls-001/command \
  -d '{"command": "adaptive_mode"}'
```

---

### 4. Traffic Sensors (MQTT)

#### Supported Hardware
- Wavetronix SmartSensor Matrix
- Sensys MagNode
- Iteris Vantage
- Flir TrafiOne
- SICK AG inductive loops

#### Connection Setup

```json
{
  "protocol": "mqtt",
  "connection": {
    "broker": "mqtt://broker.local:1883",
    "topic": "sensors/traffic/+",
    "username": "sensor_user",
    "password": "sensor_pass"
  }
}
```

#### MQTT Topic Structure
```
sensors/traffic/{sensor_id}/telemetry   → Publishes vehicle counts, speed
sensors/traffic/{sensor_id}/status      → Publishes health status
sensors/traffic/{sensor_id}/cmd         → Subscribes for commands
```

#### Example Payload
```json
{
  "deviceId": "sen-201",
  "timestamp": "2026-06-01T10:30:00Z",
  "readings": {
    "vehicleCount": 42,
    "speed": 55.3,
    "occupancy": 68,
    "temperature": 22.5
  }
}
```

---

### 5. V2X Hubs (MQTT/DSRC)

#### Supported Hardware
- Commsignia RS-4200
- Cohda MK5
- Savari StreetWAVE
- Qualcomm C-V2X modules

#### Connection Setup

```json
{
  "protocol": "mqtt",
  "connection": {
    "broker": "mqtts://v2x-broker.local:8883",
    "topic": "v2x/manhattan/+",
    "username": "v2x_client",
    "password": "v2x_pass"
  }
}
```

#### Message Types
- BSM (Basic Safety Messages)
- SPaT (Signal Phase and Timing)
- MAP (Intersection Geometry)
- TIM (Traveler Information Messages)

---

## Network Configuration

### Recommended Network Topology

```
┌─────────────────────────────────────────────────────────┐
│                    Public Internet                       │
└────────────────────┬────────────────────────────────────┘
                     │
              ┌──────▼──────┐
              │  Firewall   │
              │  (NAT/VPN)  │
              └──────┬──────┘
                     │
         ┌───────────┴───────────┐
         │                       │
    ┌────▼─────┐          ┌─────▼────┐
    │  STMS    │          │   IoT    │
    │ Platform │          │ Devices  │
    │  VLAN    │          │  VLAN    │
    │ 10.0.1.0 │          │ 10.0.2.0 │
    └──────────┘          └──────────┘
```

### Port Forwarding

| Device Type    | Protocol | Port(s)      | Firewall Rule              |
|----------------|----------|--------------|----------------------------|
| Drones         | UDP      | 14550        | Allow 10.0.2.0/24 → 3006  |
| IP Cameras     | TCP      | 554, 80      | Allow 10.0.2.0/24 → 3006  |
| Traffic Lights | TCP      | 502          | Allow 10.0.2.0/24 → 3006  |
| MQTT Sensors   | TCP      | 1883, 8883   | Allow 10.0.2.0/24 → 1883  |

---

## Security Best Practices

### 1. Authentication
- Use strong passwords for all devices
- Rotate credentials every 90 days
- Store credentials in environment variables, never in code

### 2. Encryption
- Use TLS/SSL for all MQTT connections
- Enable HTTPS for REST APIs
- Use VPN for remote device access

### 3. Network Isolation
- Place IoT devices on separate VLAN
- Implement firewall rules between VLANs
- Disable unnecessary services on devices

### 4. Access Control
- Implement role-based access control (RBAC)
- Audit all command issuances
- Log all device connections/disconnections

### 5. Device Hardening
- Update firmware regularly
- Disable unused protocols
- Change default credentials immediately
- Enable device audit logging

---

## Monitoring & Alerts

### Health Checks

```bash
# Check IoT Manager status
curl http://localhost:3006/health

# List all connected devices
curl http://localhost:3006/api/devices | jq '.devices[] | {id, status}'

# Check device telemetry freshness
curl http://localhost:3006/api/devices/drn-001/telemetry | jq '.timestamp'
```

### Alerts

The system automatically generates alerts for:

- Device offline (no heartbeat for 60 seconds)
- Battery low (< 20%)
- Connection errors
- Telemetry anomalies
- Command failures

Query alerts:

```sql
SELECT * FROM device_alerts 
WHERE acknowledged = false 
ORDER BY created_at DESC;
```

---

## Troubleshooting

### Problem: Device Won't Connect

**Check network connectivity**
```bash
ping 192.168.1.100
telnet 192.168.1.100 554
```

**Verify credentials**
```bash
# Test camera RTSP
ffplay "rtsp://admin:password@192.168.1.100:554/stream1"

# Test MQTT broker
mosquitto_sub -h broker.local -t "sensors/#" -u sensor_user -P sensor_pass
```

**Check IoT Manager logs**
```bash
docker logs stms-iot-manager --tail 100
```

### Problem: No Telemetry Received

**Verify device is publishing**
```bash
# MQTT
mosquitto_sub -h broker.local -t "sensors/+/telemetry" -v

# Kafka
docker exec stms-kafka kafka-console-consumer \
  --bootstrap-server localhost:9092 \
  --topic iot-telemetry-drone
```

**Check database inserts**
```sql
SELECT device_id, timestamp, telemetry_data
FROM iot_telemetry
WHERE device_id = 'drn-001'
ORDER BY timestamp DESC
LIMIT 10;
```

### Problem: High Latency

**Check network performance**
```bash
# Measure RTT to device
ping -c 100 192.168.1.100 | tail -1

# Check for packet loss
mtr --report 192.168.1.100
```

**Optimize polling intervals**
- Increase `pollInterval` for HTTP/Modbus devices
- Reduce telemetry publish frequency on MQTT devices
- Enable data aggregation on device side

---

## Production Checklist

- [ ] All devices registered in database
- [ ] Credentials stored securely (env vars/secrets manager)
- [ ] Network firewall rules configured
- [ ] TLS/SSL enabled for all protocols
- [ ] Device firmware updated to latest version
- [ ] Monitoring alerts configured
- [ ] Backup and disaster recovery plan in place
- [ ] Load testing completed
- [ ] Documentation updated with device-specific details

---

## Support

For issues or questions:
- Check logs: `docker logs stms-iot-manager`
- Review documentation: `services/iot-manager/README.md`
- Database schema: `services/iot-manager/schema.sql`

---

## Next Steps

1. **Register your real devices** using the API
2. **Connect devices** and verify telemetry is flowing
3. **Configure frontend** to display live data
4. **Set up monitoring** and alerting
5. **Tune performance** based on your device density

Your real IoT devices are now fully integrated with the STMS platform! 🎉
