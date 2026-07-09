# Real Drone Integration Setup Guide

This guide will help you connect real drones to the UAV Fleet Command system.

---

## Prerequisites

Before connecting real drones, ensure you have:

1. ✅ IoT Manager service running (`docker-compose up iot-manager`)
2. ✅ Kafka running (`docker-compose up kafka`)
3. ✅ TimescaleDB with IoT schema (`psql < services/iot-manager/schema.sql`)
4. ✅ Realtime WebSocket service running
5. ✅ Command Center frontend running

---

## Supported Drone Hardware

### Option 1: DJI Drones (Recommended)
- **Models**: Matrice 300 RTK, Matrice 30, Mavic 3 Enterprise
- **Protocol**: MAVLink (via DJI SDK bridge)
- **Connection**: UDP MAVLink on port 14550

### Option 2: PX4-Based Drones
- **Models**: Any PX4 autopilot (Pixhawk, CUAV, Holybro)
- **Protocol**: Native MAVLink 2.0
- **Connection**: UDP or TCP MAVLink

### Option 3: ArduPilot Drones
- **Models**: Any ArduPilot-based system
- **Protocol**: Native MAVLink
- **Connection**: UDP MAVLink

---

## Quick Start: Connect Your First Drone

### Step 1: Register the Drone

Create a device configuration file `my-drone.json`:

```json
{
  "id": "drn-real-001",
  "name": "My DJI Matrice 300",
  "type": "drone",
  "protocol": "mavlink",
  "connection": {
    "mavlinkPort": 14550,
    "vehicleId": 1
  },
  "metadata": {
    "coordinates": [40.7128, -74.0060],
    "coverage": 400,
    "manufacturer": "DJI",
    "model": "Matrice 300 RTK",
    "firmwareVersion": "v1.2.3"
  },
  "enabled": true
}
```

Register the drone:

```bash
curl -X POST http://localhost:3006/api/devices/register \
  -H "Content-Type: application/json" \
  -d @my-drone.json
```

### Step 2: Start MAVLink Connection

**Option A: Direct Connection (Drone connected via USB/Serial)**

```bash
# Forward MAVLink from serial port to UDP
mavproxy.py --master=/dev/ttyUSB0 --baudrate 57600 --out=udp:localhost:14550
```

**Option B: DJI SDK Bridge**

```bash
# Use DJI Onboard SDK to bridge to MAVLink
dji-sdk-bridge --port 14550
```

**Option C: QGroundControl/Mission Planner Relay**

1. Connect drone to QGroundControl
2. Enable MAVLink forwarding in settings
3. Set forward address to `localhost:14550`

### Step 3: Connect in IoT Manager

```bash
curl -X POST http://localhost:3006/api/devices/drn-real-001/connect
```

### Step 4: Verify Telemetry

```bash
# Check telemetry in IoT Manager
curl http://localhost:3006/api/devices/drn-real-001/telemetry

# Watch Kafka stream
docker exec stms-kafka kafka-console-consumer \
  --bootstrap-server localhost:9092 \
  --topic iot-telemetry-drone \
  --from-beginning
```

### Step 5: View in Dashboard

1. Open Command Center: `http://localhost:3000/super-admin`
2. Navigate to "UAV Fleet Command" section
3. Your drone should appear with "active" status
4. Click to select and view live telemetry

---

## Detailed Setup: DJI Matrice 300 RTK

### Hardware Setup

1. **Power on the drone** and remote controller
2. **Connect onboard computer** (e.g., Nvidia Jetson, Raspberry Pi) to drone via UART/USB
3. **Install DJI Onboard SDK** on the onboard computer

### Software Setup on Onboard Computer

```bash
# Install DJI Onboard SDK
git clone https://github.com/dji-sdk/Onboard-SDK.git
cd Onboard-SDK
mkdir build && cd build
cmake ..
make
sudo make install

# Install MAVLink library
sudo apt-get install ros-noetic-mavlink

# Install MAVProxy for testing
sudo pip3 install mavproxy
```

### Configure DJI SDK App

Create `UserConfig.txt`:

```ini
app_id = YOUR_APP_ID
app_key = YOUR_APP_KEY
device = /dev/ttyUSB0
baudrate = 921600
acm_port = /dev/ttyACM0
```

### Start MAVLink Bridge

```bash
# Run DJI to MAVLink bridge
./dji-mavlink-bridge --config UserConfig.txt --mavlink-port 14550
```

### Network Configuration

If onboard computer is remote:

```bash
# Forward MAVLink over network
mavproxy.py --master=udp:0.0.0.0:14550 --out=udp:<IoT-Manager-IP>:14550
```

---

## Detailed Setup: PX4 Autopilot

### Hardware Setup

1. Connect Pixhawk to computer via USB or telemetry radio
2. Ensure PX4 firmware is up to date

### Configure MAVLink Stream

Connect via QGroundControl and set MAVLink stream parameters:

```
MAV_0_CONFIG = TELEM 1
MAV_0_MODE = Normal
MAV_0_RATE = 100000 (Baud rate)
SER_TEL1_BAUD = 57600
```

### Start MAVLink Connection

```bash
# Via USB
mavproxy.py --master=/dev/ttyACM0 --out=udp:localhost:14550

# Via telemetry radio
mavproxy.py --master=/dev/ttyUSB0 --baudrate 57600 --out=udp:localhost:14550
```

### Test Connection

```bash
# Verify MAVLink packets
mavproxy.py --master=udp:localhost:14550
```

You should see:
```
HEARTBEAT from vehicle (1:1)
GPS_RAW_INT from vehicle
ATTITUDE from vehicle
```

---

## Sending Commands to Real Drones

### Takeoff Command

```bash
curl -X POST http://localhost:3006/api/devices/drn-real-001/command \
  -H "Content-Type: application/json" \
  -d '{
    "command": "takeoff",
    "params": {
      "altitude": 50
    }
  }'
```

Backend translates this to:
- **MAVLink**: `MAV_CMD_NAV_TAKEOFF` with altitude parameter

### Navigate to Waypoint

```bash
curl -X POST http://localhost:3006/api/devices/drn-real-001/command \
  -d '{
    "command": "goto",
    "params": {
      "lat": 40.7580,
      "lng": -73.9855,
      "alt": 100
    }
  }'
```

Backend translates to:
- **MAVLink**: `MAV_CMD_NAV_WAYPOINT` message

### Return to Base (RTB)

```bash
curl -X POST http://localhost:3006/api/devices/drn-real-001/command \
  -d '{"command": "rtb"}'
```

Backend translates to:
- **MAVLink**: `MAV_CMD_NAV_RETURN_TO_LAUNCH`

### Emergency Stop

```bash
curl -X POST http://localhost:3006/api/devices/drn-real-001/command \
  -d '{"command": "emergency"}'
```

Backend translates to:
- **MAVLink**: `MAV_CMD_DO_MOTOR_STOP` (immediate motor cutoff)

---

## Dashboard Controls

Once your drone is connected, you can control it from the Command Center:

1. **Select Drone**: Click on drone card in "UAV Fleet Command"
2. **View Telemetry**: Real-time position, battery, altitude, speed
3. **Mission Control Tab**:
   - **Dispatch**: Arms and takes off
   - **Recall**: Returns to hold position
   - **RTB**: Returns to launch point
   - **Hold**: Maintains current position
   - **Emergency Abort**: Immediate motor stop
4. **Live Feed Tab**: View simulated camera feed (connect real camera via RTSP)
5. **Analytics Tab**: Flight path visualization and mission history

---

## Troubleshooting

### Drone not connecting

**Check MAVLink port:**
```bash
netstat -an | grep 14550
```

**Test MAVLink stream:**
```bash
mavproxy.py --master=udp:localhost:14550
```

**Check IoT Manager logs:**
```bash
docker logs stms-iot-manager --tail 100
```

### No telemetry in dashboard

**Verify Kafka topic:**
```bash
docker exec stms-kafka kafka-console-consumer \
  --bootstrap-server localhost:9092 \
  --topic iot-telemetry-drone \
  --from-beginning
```

**Check WebSocket connection:**
Open browser console in Command Center and look for:
```
[SocketContext] Connected to WebSocket
[DeviceContext] Received drone telemetry: drn-real-001
```

**Verify device status:**
```bash
curl http://localhost:3006/api/devices/drn-real-001
```

### Commands not working

**Check device is active:**
```sql
SELECT device_id, status, last_seen 
FROM iot_devices 
WHERE device_id = 'drn-real-001';
```

**Verify MAVLink command log:**
```bash
# IoT Manager logs show MAVLink messages sent
docker logs stms-iot-manager | grep "MAVLink.*Command"
```

**Test command directly:**
```bash
# Use MAVProxy to send test command
mavproxy.py --master=udp:localhost:14550
> arm throttle
> takeoff 10
```

---

## Safety Considerations

### ⚠️ CRITICAL SAFETY RULES

1. **Always test in a safe, open area** away from people and obstacles
2. **Keep manual RC controller** connected for emergency override
3. **Set geofence limits** in drone firmware
4. **Monitor battery levels** - auto-RTB at 25%
5. **Test emergency stop** before each flight
6. **Verify GPS lock** before takeoff (minimum 10 satellites)
7. **Check local regulations** and obtain necessary permits

### Pre-Flight Checklist

- [ ] Drone battery > 80%
- [ ] GPS satellites > 10
- [ ] MAVLink connection stable
- [ ] Telemetry streaming to dashboard
- [ ] Emergency stop tested
- [ ] RC controller linked and armed
- [ ] Flight area clear of obstacles
- [ ] Weather conditions acceptable
- [ ] Geofence configured
- [ ] Return-to-home point set

---

## Production Deployment

### Network Setup

```
┌─────────────────┐
│   Real Drone    │
│  (MAVLink UDP)  │
└────────┬────────┘
         │ Port 14550
         │
┌────────▼────────┐
│  Onboard PC     │
│  (MAVLink Fwd)  │
└────────┬────────┘
         │ LTE/5G
         │
┌────────▼────────┐
│  IoT Manager    │
│  (Cloud/Edge)   │
└────────┬────────┘
         │ Kafka
         │
┌────────▼────────┐
│   Dashboard     │
│  (WebSocket)    │
└─────────────────┘
```

### Security

- **VPN tunnel** for MAVLink over public networks
- **TLS encryption** for all API communication
- **Authentication tokens** for command authorization
- **Rate limiting** on command endpoints
- **Audit logging** of all flight commands

---

## Next Steps

1. ✅ Connect your first real drone
2. ✅ Verify telemetry is flowing
3. ✅ Test commands in safe environment
4. ✅ Add more drones to your fleet
5. ✅ Configure mission waypoints
6. ✅ Integrate real camera feeds (RTSP)
7. ✅ Set up AI-assisted flight planning

**Your real drones are now integrated with the UAV Fleet Command! 🚁**
