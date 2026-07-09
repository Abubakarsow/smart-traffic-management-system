# System Diagrams

## 1. High-Level Architecture Diagram
This diagram illustrates the event-driven architecture of the STMS platform.

```mermaid
graph TD
    %% Edge Devices
    subgraph Edge["Edge / IoT Infrastructure"]
        C[CCTV Cameras] -->|RTSP| CVE[CV Engine YOLOv8]
        S[IoT Sensors] -->|MQTT| IG[IoT Gateway]
    end

    %% Event Bus
    subgraph Messaging["Event Streaming (Kafka)"]
        K[Apache Kafka Cluster]
        CVE -->|Publish Events| K
        IG -->|Publish Telemetry| K
    end

    %% Microservices
    subgraph Services["Backend Microservices"]
        TP[Traffic Processor]
        AO[AI Orchestrator]
        SO[Signal Optimizer]
        IM[Incident Manager]
        ER[Emergency Routing]
        
        K <-->|Consume/Publish| TP
        K <-->|Consume/Publish| AO
        K <-->|Consume/Publish| SO
        K <-->|Consume/Publish| IM
        K <-->|Consume/Publish| ER
    end

    %% Storage
    subgraph Data["Databases"]
        TS[(TimescaleDB)]
        PG[(PostgreSQL)]
        RD[(Redis Cache)]
        
        TP --> TS
        IM --> PG
        ER --> RD
    end

    %% Frontend & Delivery
    subgraph Presentation["Presentation Layer"]
        AG[API Gateway]
        WS[WebSocket Server]
        CC[Next.js Command Center]
        MA[React Native Mobile Apps]
        
        Services --> AG
        Services --> WS
        AG <--> CC
        AG <--> MA
        WS -->|Real-time Updates| CC
        WS -->|Real-time Updates| MA
    end
```

## 2. Core Use Case Diagram
This diagram maps out the primary actors and their interactions with the STMS.

```mermaid
usecaseDiagram
    actor "Traffic Operator" as Operator
    actor "Emergency Responder" as Responder
    actor "Citizen" as Citizen
    actor "AI System" as AI

    rectangle "Smart Traffic Management System" {
        usecase "Monitor Live Traffic" as UC1
        usecase "Manage Incidents" as UC2
        usecase "Control Traffic Signals" as UC3
        usecase "Request Green Wave" as UC4
        usecase "View Route Navigation" as UC5
        usecase "Predict Congestion" as UC6
        usecase "Auto-optimize Signals" as UC7
    }

    Operator --> UC1
    Operator --> UC2
    Operator --> UC3
    
    Responder --> UC4
    Responder --> UC5
    
    Citizen --> UC5
    
    AI --> UC6
    AI --> UC7
    UC7 -.-> UC3 : <<extends>>
```

## 3. Incident Management Sequence Diagram
How an accident is automatically detected and managed.

```mermaid
sequenceDiagram
    participant Camera as Edge Camera (CV)
    participant Kafka as Apache Kafka
    participant IM as Incident Manager
    participant DB as PostgreSQL
    participant WS as WebSocket Server
    participant CC as Command Center UI
    
    Camera->>Kafka: Publish `accident_detected` event
    Kafka->>IM: Consume event
    IM->>IM: Validate confidence score > 90%
    IM->>DB: Create Incident Record (Status: Unverified)
    IM->>Kafka: Publish `incident_created`
    Kafka->>WS: Consume `incident_created`
    WS->>CC: Push real-time alert to Operator
    CC->>Operator: Flash screen / Sound alarm
    Operator->>CC: View camera feed & Verify
    CC->>IM: API POST /incidents/{id}/verify
    IM->>DB: Update Incident Status to Active
    IM->>Kafka: Publish `incident_active`
    Note over IM,Kafka: This triggers Emergency Routing & Signal Optimization
```
