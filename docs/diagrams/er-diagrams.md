# Database Entity-Relationship Diagrams

This document contains the ER diagrams for the PostgreSQL and TimescaleDB schemas.

## Relational Schema (PostgreSQL)
Manages the core business entities, tenants, access control, and hardware inventory.

```mermaid
erDiagram
    TENANT ||--o{ USER : employs
    TENANT ||--o{ INTERSECTION : manages
    
    USER {
        uuid id PK
        uuid tenant_id FK
        string email
        string password_hash
        string role "ADMIN, OPERATOR, POLICE"
        timestamp created_at
    }
    
    TENANT {
        uuid id PK
        string name "e.g., City of Austin"
        string contact_email
    }

    INTERSECTION {
        uuid id PK
        uuid tenant_id FK
        string name
        float latitude
        float longitude
        string status "ACTIVE, MAINTENANCE"
    }

    INTERSECTION ||--o{ CAMERA : has
    INTERSECTION ||--o{ SENSOR : has
    INTERSECTION ||--o{ SIGNAL : controls

    CAMERA {
        uuid id PK
        uuid intersection_id FK
        string rtsp_url
        string direction "NORTH, SOUTH"
        boolean is_ai_enabled
    }

    SENSOR {
        uuid id PK
        uuid intersection_id FK
        string type "RADAR, INDUCTION"
    }

    SIGNAL {
        uuid id PK
        uuid intersection_id FK
        string current_phase
    }

    INCIDENT {
        uuid id PK
        uuid intersection_id FK
        uuid reported_by FK "nullable"
        string type "ACCIDENT, CONGESTION, ROADWORK"
        string severity "LOW, MEDIUM, HIGH, CRITICAL"
        string status "UNVERIFIED, ACTIVE, RESOLVED"
        timestamp created_at
        timestamp resolved_at
    }
    
    INTERSECTION ||--o{ INCIDENT : "occurs at"
```

## Time-Series Schema (TimescaleDB)
Optimized for massive ingestion of traffic telemetry.

```mermaid
erDiagram
    TRAFFIC_METRICS {
        timestamp time PK "Hypertable Partition Key"
        uuid intersection_id FK
        uuid camera_id FK
        int volume_count "Vehicles per minute"
        float avg_speed_kmh
        float occupancy_percentage
        int pedestrian_count
    }

    SENSOR_TELEMETRY {
        timestamp time PK
        uuid sensor_id FK
        string metric_name
        float metric_value
    }
```
