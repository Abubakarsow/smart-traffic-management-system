# IoT Device Manager Service

Real-time integration layer for IoT devices in the Smart Traffic Management System.

## Overview

The IoT Manager service connects real physical devices to the STMS platform:

- **Drones** via MAVLink protocol
- **IP Cameras** via RTSP/ONVIF
- **Traffic Sensors** via MQTT
- **Traffic Lights** via Modbus TCP
- **V2X Hubs** via MQTT
- **Radar Systems** via HTTP/REST APIs

## Supported Protocols

### 1. MAVLink (Drones)
- **Protocol**: MAVLink 2.0
- **Transport**: UDP
- **Devices**: PX4, ArduPilot, DJI (via MAVLink adapter)
- **Features**:
  - Real-time telemetry (position, battery, attitude)
  - Mission commands (takeoff, land, waypoint navigation)
  - Heartbeat monitoring
  - Emergency stop

### 2. RTSP/ONVIF (IP Cameras)
- **Protocol**: RTSP, ONVIF Profile S
- **Transport**: TCP/UDP
- **Devices**: Axis, Hikvision, Dahua, Bosch
- **Features**:
  - Live video streaming
  - PTZ control (pan, tilt, zoom)
  - Recording management
  - Motion detection integration

### 3. MQTT (Sensors, V2X)
- **Protocol**: MQTT 3.1.1/5.0
- **Transport**: TCP/TLS
- **Devices**: Traffic sensors, environmental sensors, V2X RSUs
- **Features**:
  - Publish/Subscribe telemetry
  - QoS levels 0-2
  - Retained messages
  - Last Will and Testament

### 4. Modbus TCP (Traffic Lights)
- **Protocol**: Modbus TCP
- **Transport**: TCP
  - **Devices**: Econolite, Siemens, McCain traffic controllers
- **Features**:
  - Read signal phases
  - Write phase timing
  - Emergency vehicle priority
  - Adaptive signal control

### 5. HTTP/REST (Radar, Legacy Systems)
- **Protocol**: HTTP/HTTPS REST API
- **Transport**: TCP/TLS
- **Devices**: Radar systems, weather stations, legacy IoT
- **Features**:
  - Polling-based telemetry
  - Webhook callbacks
  - OAuth/API key authentication

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     IoT Manager Service                      │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  MQTT    │  │ MAVLink  │  │   RTSP   │  │  Modbus  │   │
│  │ Adapter  │  │ Adapter  │  │ Adapter  │  │ Adapter  │   │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘   │
│       │             │              │             │          │
│       └─────────────┴──────────────┴─────────────┘          │
│                          │                                   │
│                   Device Manager                             │
│                          │                                   │
├──────────────────────────┼───────────────────────────────────┤
│         ┌────────────────┴────────────────┐                 │
│         │      Telemetry Router           │                 │
│         └────────────────┬────────────────┘                 │
│                          │                                   │
└──────────────────────────┼───────────────────────────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                   │
   ┌────▼────┐      ┌──────▼───────┐   ┌──────▼──────┐
   │  Kafka  │      │ TimescaleDB  │   │    Redis    │
   │ Streams │      │  (Storage)   │   │   (Cache)   │
   └─────────┘      └──────────────┘   └─────────────┘
```

## Installation

```bash
cd services/iot-manager
npm install
```

## Configuration

### 1. Environment Variables

Create `.env` file:

```env
PORT=3006
KAFKA_BROKERS=localhost:9092
DATABASE_URL=postgresql://stms_admin:stms_password@localhost:5432/stms_core
REDIS_URL=redis://localhost:6379
```

### 2. Database Setup

Run the schema creation:

```bash
psql -h localhost -U stms_admin -d stms_core -f schema.sql
```

### 3. Device Registration

Register devices via API or load from config file:

```bash
# Load example devices
curl -X POST http://localhost:3006/api/devices/register \
  -H "Content-Type: application/json" \
  -d @config/devices.example.json
```

## API Endpoints

### Device Management

#### Register Device
```http
POST /api/devices/register
Content-Type: application/json

{
  "id": "drn-001",
  "name": "Alpha UAV",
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
}
```

#### Get All Devices
```http
GET /api/devices
```

#### Connect Device
```http
POST /api/devices/:id/connect
```

#### Send Command
```http
POST /api/devices/:id/command
Content-Type: application/json

{
  "command": "goto",
  "params": {
    "lat": 40.7580,
    "lng": -73.9855,
    "alt": 100
  }
}
```

#### Get Telemetry
```http
GET /api/devices/:id/telemetry
```

## Real Device Integration Examples

### Example 1: DJI Matrice 300 RTK

```javascript
// Using MAVLink via MAVSDK
const device = {
  id: "drn-dji-001",
  type: "drone",
  protocol: "mavlink",
  connection: {
    mavlinkPort: 14550,
    vehicleId: 1
  }
};

// Drone automatically publishes telemetry to Kafka topic: iot-telemetry-drone
```

### Example 2: Axis P1455-LE IP Camera

```javascript
const camera = {
  id: "cam-axis-101",
  type: "cctv",
  protocol: "rtsp",
  connection: {
    rtspUrl: "rtsp://admin:password@192.168.1.100:554/axis-media/media.amp",
    endpoint: "http://192.168.1.100/onvif/device_service"
  }
};

// Stream is accessible at rtspUrl for CV processing
// PTZ control via ONVIF commands
```

### Example 3: Wavetronix SmartSensor

```javascript
const sensor = {
  id: "sen-wave-201",
  type: "sensor",
  protocol: "mqtt",
  connection: {
    broker: "mqtt://broker.local:1883",
    topic: "sensors/traffic/201",
    username: "sensor_user",
    password: "sensor_pass"
  }
};

// Sensor publishes to MQTT topic, manager subscribes and forwards to Kafka
```

### Example 4: Econolite ASC/3 Traffic Controller

```javascript
const trafficLight = {
  id: "tls-eco-001",
  type: "traffic_light",
  protocol: "modbus",
  connection: {
    modbusHost: "192.168.1.50",
    modbusPort: 502,
    slaveId: 1,
    pollInterval: 2000
  }
};

// Poll signal states every 2 seconds via Modbus TCP
// Send phase commands via Modbus register writes
```

## Data Flow

1. **Device → Protocol Adapter**: Real device sends telemetry via native protocol
2. **Adapter → Device Manager**: Adapter normalizes data and emits events
3. **Manager → Storage**: Telemetry stored in TimescaleDB and cached in Redis
4. **Manager → Kafka**: Real-time telemetry published to Kafka topics
5. **Kafka → Realtime Service**: WebSocket server broadcasts to frontend
6. **Frontend → Live Dashboard**: React components display real telemetry

## Security

- **TLS/SSL**: All connections encrypted in production
- **Authentication**: Per-device credentials (MQTT username/password, API keys)
- **Authorization**: Role-based access control for commands
- **Network Isolation**: Devices on separate VLAN from public internet
- **Audit Logging**: All commands logged with timestamp and issuer

## Monitoring

- **Health Checks**: HTTP endpoint `/health` reports adapter status
- **Heartbeat**: Devices send periodic heartbeats, stale devices marked offline
- **Alerts**: Offline devices, battery low, connection errors trigger alerts
- **Metrics**: Prometheus metrics exported for monitoring

## Production Deployment

### Docker Compose

```yaml
services:
  iot-manager:
    build: ./services/iot-manager
    ports:
      - "3006:3006"
    environment:
      - KAFKA_BROKERS=kafka:9092
      - DATABASE_URL=postgresql://stms_admin:stms_password@timescaledb:5432/stms_core
      - REDIS_URL=redis://redis:6379
    depends_on:
      - kafka
      - timescaledb
      - redis
    restart: unless-stopped
```

### Kubernetes

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: iot-manager
spec:
  replicas: 2
  selector:
    matchLabels:
      app: iot-manager
  template:
    spec:
      containers:
      - name: iot-manager
        image: stms/iot-manager:latest
        ports:
        - containerPort: 3006
        env:
        - name: KAFKA_BROKERS
          value: "kafka-service:9092"
```

## Troubleshooting

### Device won't connect

1. Check network connectivity: `ping <device-ip>`
2. Verify protocol port is open: `telnet <device-ip> <port>`
3. Check device credentials in configuration
4. Review adapter logs: `docker logs iot-manager`

### No telemetry received

1. Verify device is connected: `GET /api/devices/:id`
2. Check Kafka topic: `kafka-console-consumer --topic iot-telemetry-drone`
3. Check Redis cache: `redis-cli GET telemetry:<device-id>`
4. Review database inserts: `SELECT * FROM iot_telemetry WHERE device_id = '...' ORDER BY timestamp DESC LIMIT 10`

## License

MIT
