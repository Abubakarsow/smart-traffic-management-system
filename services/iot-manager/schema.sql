-- IoT Device Management Schema for TimescaleDB

-- ══════════════════════════════════════════════════════════════════════════════
-- IoT Devices Registry
-- ══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS iot_devices (
  device_id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  type VARCHAR(50) NOT NULL CHECK (type IN ('drone', 'cctv', 'sensor', 'v2x', 'radar', 'traffic_light')),
  protocol VARCHAR(50) NOT NULL CHECK (protocol IN ('mqtt', 'http', 'websocket', 'rtsp', 'mavlink', 'modbus')),
  connection_config JSONB NOT NULL,
  metadata JSONB NOT NULL,
  enabled BOOLEAN DEFAULT true,
  status VARCHAR(50) DEFAULT 'offline' CHECK (status IN ('active', 'offline', 'maintenance', 'error')),
  last_seen TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_iot_devices_type ON iot_devices(type);
CREATE INDEX idx_iot_devices_status ON iot_devices(status);
CREATE INDEX idx_iot_devices_enabled ON iot_devices(enabled);

-- ══════════════════════════════════════════════════════════════════════════════
-- IoT Telemetry (TimescaleDB Hypertable)
-- ══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS iot_telemetry (
  device_id VARCHAR(50) NOT NULL,
  device_type VARCHAR(50) NOT NULL,
  telemetry_data JSONB NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Convert to hypertable for efficient time-series storage
SELECT create_hypertable('iot_telemetry', 'timestamp', if_not_exists => TRUE);

-- Create indexes
CREATE INDEX idx_iot_telemetry_device ON iot_telemetry(device_id, timestamp DESC);
CREATE INDEX idx_iot_telemetry_type ON iot_telemetry(device_type, timestamp DESC);

-- Compression policy (compress data older than 7 days)
ALTER TABLE iot_telemetry SET (
  timescaledb.compress,
  timescaledb.compress_segmentby = 'device_id'
);

SELECT add_compression_policy('iot_telemetry', INTERVAL '7 days', if_not_exists => TRUE);

-- Retention policy (drop data older than 90 days)
SELECT add_retention_policy('iot_telemetry', INTERVAL '90 days', if_not_exists => TRUE);

-- ══════════════════════════════════════════════════════════════════════════════
-- Drone-specific tables
-- ══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS drone_missions (
  mission_id VARCHAR(50) PRIMARY KEY,
  drone_id VARCHAR(50) REFERENCES iot_devices(device_id),
  title VARCHAR(255) NOT NULL,
  type VARCHAR(50) NOT NULL CHECK (type IN ('surveillance', 'response', 'escort', 'patrol', 'recon')),
  status VARCHAR(50) NOT NULL CHECK (status IN ('active', 'pending', 'complete', 'aborted')),
  priority VARCHAR(50) NOT NULL CHECK (priority IN ('low', 'medium', 'high', 'critical')),
  waypoints JSONB NOT NULL,
  progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  assigned_by VARCHAR(255),
  notes TEXT,
  start_time TIMESTAMPTZ,
  end_time TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_drone_missions_drone ON drone_missions(drone_id);
CREATE INDEX idx_drone_missions_status ON drone_missions(status);

-- ══════════════════════════════════════════════════════════════════════════════
-- CCTV-specific tables
-- ══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS cctv_recordings (
  recording_id VARCHAR(50) PRIMARY KEY,
  camera_id VARCHAR(50) REFERENCES iot_devices(device_id),
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ,
  duration_seconds INTEGER,
  file_path VARCHAR(500),
  file_size_bytes BIGINT,
  resolution VARCHAR(20),
  fps INTEGER,
  trigger_type VARCHAR(50) CHECK (trigger_type IN ('manual', 'motion', 'scheduled', 'alert')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_cctv_recordings_camera ON cctv_recordings(camera_id, start_time DESC);

-- ══════════════════════════════════════════════════════════════════════════════
-- Traffic Light Control Log
-- ══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS traffic_light_commands (
  command_id SERIAL PRIMARY KEY,
  device_id VARCHAR(50) REFERENCES iot_devices(device_id),
  command_type VARCHAR(50) NOT NULL,
  parameters JSONB,
  issued_by VARCHAR(255),
  issued_at TIMESTAMPTZ DEFAULT NOW(),
  executed_at TIMESTAMPTZ,
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'executed', 'failed'))
);

CREATE INDEX idx_traffic_light_commands_device ON traffic_light_commands(device_id, issued_at DESC);

-- ══════════════════════════════════════════════════════════════════════════════
-- Device Alerts
-- ══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS device_alerts (
  alert_id SERIAL PRIMARY KEY,
  device_id VARCHAR(50) REFERENCES iot_devices(device_id),
  alert_type VARCHAR(50) NOT NULL CHECK (alert_type IN ('offline', 'battery_low', 'error', 'maintenance_required', 'anomaly')),
  severity VARCHAR(50) NOT NULL CHECK (severity IN ('info', 'warning', 'critical')),
  message TEXT NOT NULL,
  acknowledged BOOLEAN DEFAULT false,
  acknowledged_by VARCHAR(255),
  acknowledged_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_device_alerts_device ON device_alerts(device_id, created_at DESC);
CREATE INDEX idx_device_alerts_severity ON device_alerts(severity, acknowledged);

-- ══════════════════════════════════════════════════════════════════════════════
-- Continuous Aggregates for Analytics
-- ══════════════════════════════════════════════════════════════════════════════

-- Device uptime by hour
CREATE MATERIALIZED VIEW device_uptime_hourly
WITH (timescaledb.continuous) AS
SELECT 
  device_id,
  device_type,
  time_bucket('1 hour', timestamp) AS hour,
  COUNT(*) as telemetry_count,
  AVG((telemetry_data->>'battery')::numeric) as avg_battery
FROM iot_telemetry
WHERE device_type IN ('drone', 'cctv')
GROUP BY device_id, device_type, hour;

SELECT add_continuous_aggregate_policy('device_uptime_hourly',
  start_offset => INTERVAL '3 hours',
  end_offset => INTERVAL '1 hour',
  schedule_interval => INTERVAL '1 hour',
  if_not_exists => TRUE
);

-- ══════════════════════════════════════════════════════════════════════════════
-- Sample Data for Testing
-- ══════════════════════════════════════════════════════════════════════════════

-- Insert sample devices (for demo/testing)
INSERT INTO iot_devices (device_id, name, type, protocol, connection_config, metadata, enabled) VALUES
('drn-sim-001', 'Simulated Alpha UAV', 'drone', 'mavlink', 
 '{"mavlinkPort": 14550, "vehicleId": 1}',
 '{"coordinates": [40.7128, -74.0060], "coverage": 400, "manufacturer": "DJI", "model": "Matrice 300"}',
 true),
('cam-sim-101', 'Simulated Times Square CCTV', 'cctv', 'rtsp',
 '{"rtspUrl": "rtsp://demo:demo@camera.local:554/stream"}',
 '{"coordinates": [40.7580, -73.9855], "manufacturer": "Axis", "model": "P1455-LE"}',
 true),
('tls-sim-001', 'Simulated Broadway & 42nd Traffic Light', 'traffic_light', 'modbus',
 '{"modbusHost": "192.168.1.100", "modbusPort": 502, "slaveId": 1, "pollInterval": 2000}',
 '{"coordinates": [40.7549, -73.9840], "manufacturer": "Econolite", "model": "ASC/3"}',
 true)
ON CONFLICT (device_id) DO NOTHING;

COMMENT ON TABLE iot_devices IS 'Registry of all IoT devices (drones, cameras, sensors, traffic lights)';
COMMENT ON TABLE iot_telemetry IS 'Time-series telemetry data from all IoT devices';
COMMENT ON TABLE drone_missions IS 'Drone mission planning and tracking';
COMMENT ON TABLE cctv_recordings IS 'CCTV recording metadata and file locations';
COMMENT ON TABLE traffic_light_commands IS 'Traffic light control command log';
COMMENT ON TABLE device_alerts IS 'Alerts and notifications from IoT devices';
