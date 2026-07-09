package kafka

import (
	"context"
	"encoding/json"
	"log"
	"os"

	"github.com/segmentio/kafka-go"
	"stms.enterprise/traffic-processor/internal/models"
)

type Consumer struct {
	Reader *kafka.Reader
}

func NewConsumer() *Consumer {
	brokers := []string{os.Getenv("KAFKA_BROKERS")}
	if len(brokers) == 0 || brokers[0] == "" {
		brokers = []string{"localhost:9092"}
	}

	reader := kafka.NewReader(kafka.ReaderConfig{
		Brokers:  brokers,
		Topic:    "cv-detections",
		GroupID:  "traffic-processor-group",
		MinBytes: 10e3, // 10KB
		MaxBytes: 10e6, // 10MB
	})

	return &Consumer{Reader: reader}
}

func (c *Consumer) Consume(ctx context.Context, eventChan chan<- models.TelemetryEvent) {
	defer c.Reader.Close()
	log.Println("Starting Kafka consumer on topic: cv-detections")

	for {
		m, err := c.Reader.ReadMessage(ctx)
		if err != nil {
			if ctx.Err() != nil {
				return
			}
			log.Printf("Error reading message: %v", err)
			continue
		}

		var event models.TelemetryEvent
		if err := json.Unmarshal(m.Value, &event); err != nil {
			log.Printf("Error unmarshaling message: %v", err)
			continue
		}

		eventChan <- event
	}
}
