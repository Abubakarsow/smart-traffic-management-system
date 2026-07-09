package models

import "time"

// TelemetryEvent represents a flat event received from edge devices (CV Engine)
type TelemetryEvent struct {
	IntersectionID  string  `json:"intersection_id"`
	TimestampFloat  float64 `json:"timestamp"`
	VehicleCount    int     `json:"vehicle_count,omitempty"`
	PedestrianCount int     `json:"pedestrian_count,omitempty"`
	AverageSpeed    float64 `json:"average_speed,omitempty"`
	Type            string  `json:"type"` // e.g., "TELEMETRY", "ACCIDENT"
	Confidence      float64 `json:"confidence,omitempty"`
	Severity        string  `json:"severity,omitempty"`
	Message         string  `json:"message,omitempty"`
}

// AggregatedMetrics represents aggregated data over a time window to be stored in TimescaleDB
type AggregatedMetrics struct {
	IntersectionID   string    `json:"intersection_id"`
	WindowStart      time.Time `json:"window_start"`
	WindowEnd        time.Time `json:"window_end"`
	TotalVehicles    int       `json:"total_vehicles"`
	AvgSpeed         float64   `json:"avg_speed"`
	CongestionLevel  string    `json:"congestion_level"` // Computed based on rules/heuristics
	IncidentDetected bool      `json:"incident_detected"`
}
