# System Architecture

## Overview
The Smart Traffic Management & Urban Mobility Intelligence Platform (STMS) is built using a modern, scalable event-driven microservices architecture. It leverages edge computing for computer vision, centralized streaming for high-throughput telemetry, and decoupled microservices for AI orchestration, traffic analytics, and command-center visualization.

## Architecture Layers

### 1. Edge & IoT Layer
- **Cameras & Sensors**: Deployed at intersections and key roadways.
- **Computer Vision Engine**: Edge nodes running YOLOv8 and OpenCV to detect vehicles, estimate speeds, and identify pedestrians without transmitting raw video to the cloud, reducing bandwidth.
- **IoT Gateways**: Transmit telemetry (weather, road conditions) via MQTT.

### 2. Ingestion & Streaming Layer
- **MQTT Broker**: Handles lightweight connections from edge devices.
- **Apache Kafka**: The central nervous system of the platform. All processed edge events, telemetry, and internal service events are published to Kafka topics (e.g., `traffic.events.raw`, `incidents.detected`, `signals.updates`).

### 3. Processing & Intelligence Layer (Microservices)
- **Traffic Processor (Golang)**: High-performance stream processing engine that aggregates raw events into traffic flow metrics.
- **AI Orchestrator (Python/FastAPI)**: Coordinates advanced models (LSTM for prediction, Reinforcement Learning for signal optimization).
- **Incident Manager (Node.js)**: Listens for anomaly events and triggers workflows for emergency response.

### 4. Storage & State Layer
- **TimescaleDB (PostgreSQL)**: Optimized for heavy time-series data (traffic counts, queue lengths over time).
- **PostgreSQL**: Relational storage for tenants, users, configurations, and intersection metadata.
- **Redis**: Low-latency cache for real-time dashboard data and active emergency vehicle tracking.

### 5. Presentation Layer
- **API Gateway (Kong/Node.js)**: Aggregates REST and GraphQL endpoints.
- **WebSockets Server**: Pushes live traffic updates and incidents to the frontends.
- **Command Center (Next.js)**: Enterprise dashboard for operators.
- **Mobile Apps (React Native)**: Field applications for police, emergency services, and citizens.

## Key Design Principles
- **Loose Coupling**: Services communicate asynchronously via Kafka where possible.
- **Scalability**: Services can be independently scaled via Kubernetes HPA.
- **Fault Tolerance**: Kafka provides replayability. Multi-AZ deployment ensures high availability.
- **Security**: Zero-trust network within the K8s cluster, strict RBAC, and TLS for all data in transit.
