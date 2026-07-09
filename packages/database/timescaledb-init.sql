-- TimescaleDB Setup for STMS Telemetry

-- Create the extension if not exists
CREATE EXTENSION IF NOT EXISTS timescaledb;

-- Table for high-throughput traffic metrics
CREATE TABLE IF NOT EXISTS traffic_metrics (
    time TIMESTAMPTZ NOT NULL,
    intersection_id UUID NOT NULL,
    camera_id UUID,
    volume_count INTEGER NOT NULL DEFAULT 0,
    avg_speed_kmh DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    occupancy_percentage DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    pedestrian_count INTEGER NOT NULL DEFAULT 0
);

-- Convert to TimescaleDB hypertable partitioned by time
SELECT create_hypertable('traffic_metrics', 'time', if_not_exists => TRUE);

-- Create index for fast querying by intersection
CREATE INDEX ON traffic_metrics (intersection_id, time DESC);

-- Table for raw IoT sensor telemetry
CREATE TABLE IF NOT EXISTS sensor_telemetry (
    time TIMESTAMPTZ NOT NULL,
    sensor_id UUID NOT NULL,
    metric_name VARCHAR(50) NOT NULL,
    metric_value DOUBLE PRECISION NOT NULL
);

-- Convert to TimescaleDB hypertable
SELECT create_hypertable('sensor_telemetry', 'time', if_not_exists => TRUE);

-- Create index for fast querying by sensor
CREATE INDEX ON sensor_telemetry (sensor_id, time DESC);
