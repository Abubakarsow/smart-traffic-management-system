package db

import (
	"context"
	"fmt"
	"os"

	"github.com/jackc/pgx/v5/pgxpool"
	"stms.enterprise/traffic-processor/internal/models"
)

type Client struct {
	Pool *pgxpool.Pool
}

func NewClient(ctx context.Context) (*Client, error) {
	connStr := os.Getenv("DATABASE_URL")
	if connStr == "" {
		connStr = "postgres://stms_admin:stms_password@localhost:5432/stms_core"
	}

	config, err := pgxpool.ParseConfig(connStr)
	if err != nil {
		return nil, fmt.Errorf("unable to parse DATABASE_URL: %v", err)
	}

	pool, err := pgxpool.NewWithConfig(ctx, config)
	if err != nil {
		return nil, fmt.Errorf("unable to connect to database: %v", err)
	}

	return &Client{Pool: pool}, nil
}

func (c *Client) SaveTelemetry(ctx context.Context, metrics models.AggregatedMetrics) error {
	// Calculate mock occupancy percentage based on total vehicles (e.g. 50 vehicles = 100% capacity)
	occupancy := float64(metrics.TotalVehicles) * 2.0
	if occupancy > 100.0 {
		occupancy = 100.0
	}

	query := `
		INSERT INTO "Telemetry" (id, "intersectionId", timestamp, "vehicleCount", "avgSpeed", occupancy)
		VALUES (gen_random_uuid(), $1, $2, $3, $4, $5)
	`
	_, err := c.Pool.Exec(ctx, query, metrics.IntersectionID, metrics.WindowStart, metrics.TotalVehicles, metrics.AvgSpeed, occupancy)
	if err != nil {
		return fmt.Errorf("failed to insert telemetry: %v", err)
	}
	return nil
}

func (c *Client) Close() {
	if c.Pool != nil {
		c.Pool.Close()
	}
}
