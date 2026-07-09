package main

import (
	"context"
	"fmt"
	"log"
	"os"
	"os/signal"
	"syscall"
	"time"

	"stms.enterprise/traffic-processor/internal/db"
	"stms.enterprise/traffic-processor/internal/kafka"
	"stms.enterprise/traffic-processor/internal/models"
)

func main() {
	fmt.Println("🚀 Starting Nexora STMS Traffic Processor [Go Engine]...")

	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	// 1. Initialize Database
	dbClient, err := db.NewClient(ctx)
	if err != nil {
		log.Fatalf("❌ Database initialization failed: %v", err)
	}
	defer dbClient.Close()
	log.Println("✅ TimescaleDB connection established.")

	// 2. Initialize Kafka Consumer
	consumer := kafka.NewConsumer()
	log.Println("✅ Kafka consumer initialized.")

	// 3. Setup Channels
	eventChan := make(chan models.TelemetryEvent, 1000) // Buffer for high throughput

	// 4. Start Consumer Goroutine
	go consumer.Consume(ctx, eventChan)

	// 5. Start Processor Goroutine
	go func() {
		for {
			select {
			case event := <-eventChan:
				// Convert float epoch timestamp to time.Time
				eventTime := time.Unix(int64(event.TimestampFloat), 0)

				// Determine Congestion Level based on vehicle count
				congestion := "LOW"
				if event.VehicleCount > 35 {
					congestion = "HIGH"
				} else if event.VehicleCount > 15 {
					congestion = "MEDIUM"
				}

				// Process and store telemetry
				agg := models.AggregatedMetrics{
					IntersectionID:   event.IntersectionID,
					WindowStart:      eventTime,
					WindowEnd:        eventTime.Add(1 * time.Minute),
					TotalVehicles:    event.VehicleCount,
					AvgSpeed:         event.AverageSpeed,
					CongestionLevel:  congestion,
					IncidentDetected: event.Type == "ACCIDENT",
				}

				if err := dbClient.SaveTelemetry(ctx, agg); err != nil {
					log.Printf("⚠️ Failed to save telemetry: %v", err)
				}
			case <-ctx.Done():
				return
			}
		}
	}()

	fmt.Println("🛰️ Traffic Processor is now online and processing live streams.")

	// Wait for shutdown signal
	sigchan := make(chan os.Signal, 1)
	signal.Notify(sigchan, syscall.SIGINT, syscall.SIGTERM)
	sig := <-sigchan
	fmt.Printf("\n🛑 Received signal %v: performing graceful shutdown...\n", sig)
	
	cancel()
	time.Sleep(1 * time.Second) // Allow goroutines to finish
	fmt.Println("👋 Traffic Processor stopped.")
}

