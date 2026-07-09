# Microservices Architecture Breakdown

The STMS platform is composed of several independent, highly specialized microservices. This document defines the bounded contexts and responsibilities of each core service.

## 1. Traffic Processor (Golang)
- **Responsibility**: Ingests high-throughput telemetry and raw events from Kafka (e.g., `vehicle_detected`, `speed_reading`).
- **Functionality**: Aggregates data into time-series windows (e.g., 1-minute, 5-minute intervals), calculates average speed, volume, and occupancy for intersections, and writes to TimescaleDB.
- **Why Golang?**: Exceptional concurrency model and low memory footprint for massive stream processing.

## 2. Computer Vision Engine (Python/C++)
- **Responsibility**: Processes live video feeds at the edge or localized GPU clusters.
- **Functionality**: Uses YOLOv8 and deep SORT for object detection and tracking. Extracts metadata (vehicle counts, types, license plates if authorized) and publishes to Kafka. Does NOT send raw video frames to the central cloud.
- **Why Python/C++?**: Native ecosystem for OpenCV, PyTorch, and TensorRT optimization.

## 3. AI Orchestrator (Python/FastAPI)
- **Responsibility**: Manages predictive models and anomaly detection.
- **Functionality**: Consumes historical traffic data to run inference (e.g., predicting congestion 30 minutes ahead). Publishes predictions back to Kafka.
- **Why Python?**: Standard for Data Science and Machine Learning.

## 4. Signal Optimizer (Python/Node.js)
- **Responsibility**: Adaptive traffic light control.
- **Functionality**: Subscribes to real-time traffic queues and density metrics. Uses Reinforcement Learning to determine the optimal green light phase durations to maximize throughput. Sends control signals to IoT gateways.

## 5. Incident Manager (Node.js)
- **Responsibility**: Handles the lifecycle of accidents, roadworks, and emergencies.
- **Functionality**: Subscribes to anomaly events. Generates alerts, notifies operators, and coordinates with Emergency Routing to clear corridors. Exposes REST/GraphQL APIs for manual operator overrides.
- **Why Node.js?**: Excellent for complex business logic, async I/O, and JSON manipulation.

## 6. Emergency Routing (Golang)
- **Responsibility**: Calculates the fastest routes for emergency vehicles dynamically.
- **Functionality**: Interacts with the Signal Optimizer to trigger "Green Wave" corridors (forcing green lights ahead of an ambulance).
- **Why Golang?**: Fast execution for graph algorithms (Dijkstra/A*) on large road networks in real-time.

## 7. Digital Twin Synchronization Service (Node.js)
- **Responsibility**: Feeds the real-time state of the city to the Digital Twin UI (CesiumJS/Unity).
- **Functionality**: Bridges Kafka events to highly compressed binary WebSockets messages for massive 3D rendering clients.

## 8. Auth & Identity Service (Node.js)
- **Responsibility**: Centralized Authentication and Authorization.
- **Functionality**: Manages JWTs, OAuth2 integrations (for external agency access), and Multi-Tenant RBAC (e.g., Police vs. Traffic Engineer).

## Communication Patterns
- **Synchronous**: API Gateway to microservices via REST/gRPC (for direct queries, e.g., "Get Incident Details").
- **Asynchronous**: Microservice to microservice via Apache Kafka (for events, e.g., "Incident Created").
