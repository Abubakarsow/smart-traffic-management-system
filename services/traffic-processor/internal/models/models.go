package models

import "time"

type TrafficSnapshot struct {
	IntersectionID  string    `json:"intersection_id"`
	Timestamp       time.Time `json:"timestamp"`
	VehicleCount    int       `json:"vehicle_count"`
	PedestrianCount int       `json:"pedestrian_count"`
	AverageSpeed    float64   `json:"average_speed"`
	Type            string    `json:"type"`
}

