package main

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/segmentio/kafka-go"
)

type PredictionEvent struct {
	IntersectionID string  `json:"intersection_id"`
	Prediction     string  `json:"prediction"`
	Probability    float64 `json:"probability"`
	HorizonMinutes int     `json:"horizon_minutes"`
}

type SignalCommand struct {
	IntersectionID string `json:"intersection_id"`
	Action         string `json:"action"`
	GreenDuration  int    `json:"green_duration_seconds"`
	Timestamp      int64  `json:"timestamp"`
}

func main() {
	fmt.Println("🚦 Starting Nexora Adaptive Signal Optimizer...")

	brokers := []string{os.Getenv("KAFKA_BROKERS")}
	if len(brokers) == 0 || brokers[0] == "" {
		brokers = []string{"localhost:9092"}
	}

	// 1. Kafka Reader for Predictions
	reader := kafka.NewReader(kafka.ReaderConfig{
		Brokers: brokers,
		Topic:   "congestion-predictions",
		GroupID: "signal-optimizer-group",
	})

	// 2. Kafka Writer for Commands
	writer := &kafka.Writer{
		Addr:     kafka.TCP(brokers...),
		Topic:    "signal-commands",
		Balancer: &kafka.LeastBytes{},
	}

	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	fmt.Println("✅ Signal Optimizer logic initialized. Listening for AI predictions...")

	// Processing Loop
	go func() {
		for {
			m, err := reader.ReadMessage(ctx)
			if err != nil {
				if ctx.Err() != nil {
					return
				}
				log.Printf("Error reading prediction: %v", err)
				continue
			}

			var pred PredictionEvent
			if err := json.Unmarshal(m.Value, &pred); err != nil {
				log.Printf("Error unmarshaling prediction: %v", err)
				continue
			}

			log.Printf("🧠 AI Prediction received for %s: %s (Prob: %.2f)", pred.IntersectionID, pred.Prediction, pred.Probability)

			// Logic: Adaptive Signal Control
			var cmd SignalCommand
			cmd.IntersectionID = pred.IntersectionID
			cmd.Timestamp = time.Now().Unix()

			if pred.Prediction == "SEVERE" {
				log.Printf("🚨 SEVERE congestion predicted for %s. Implementing Emergency Green Wave.", pred.IntersectionID)
				cmd.Action = "GREEN_WAVE"
				cmd.GreenDuration = 120 // Increase green time to flush traffic
			} else if pred.Prediction == "MODERATE" {
				cmd.Action = "ADAPTIVE_CYCLE"
				cmd.GreenDuration = 90
			} else {
				cmd.Action = "NORMAL_OPERATION"
				cmd.GreenDuration = 60
			}

			// Publish Signal Command
			payload, _ := json.Marshal(cmd)
			err = writer.WriteMessages(ctx, kafka.Message{Value: payload})
			if err != nil {
				log.Printf("❌ Failed to publish signal command: %v", err)
			} else {
				log.Printf("📡 Signal command published: %s for %s", cmd.Action, cmd.IntersectionID)
			}
		}
	}()

	// Graceful Shutdown
	sigchan := make(chan os.Signal, 1)
	signal.Notify(sigchan, syscall.SIGINT, syscall.SIGTERM)
	<-sigchan

	fmt.Println("Shutting down Signal Optimizer...")
	reader.Close()
	writer.Close()
}
