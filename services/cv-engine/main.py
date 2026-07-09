import time
import json
import random
from kafka import KafkaProducer

# Configuration
KAFKA_BROKERS = ['localhost:9092']
TOPIC = 'cv-detections'

def get_producer():
    try:
        return KafkaProducer(
            bootstrap_servers=KAFKA_BROKERS,
            value_serializer=lambda v: json.dumps(v).encode('utf-8')
        )
    except Exception as e:
        print(f"Failed to connect to Kafka: {e}")
        return None

def simulate_detections():
    producer = get_producer()
    if not producer:
        return

    intersections = ["int-001", "int-002", "int-003"]
    
    print("CV Engine Simulation started. Sending events to Kafka...")
    
    while True:
        # Simulate normal traffic flow
        for int_id in intersections:
            event = {
                "intersection_id": int_id,
                "timestamp": time.time(),
                "vehicle_count": random.randint(5, 50),
                "pedestrian_count": random.randint(0, 10),
                "average_speed": random.uniform(20.0, 60.0),
                "type": "TELEMETRY"
            }
            producer.send(TOPIC, event)
            
            # Occasionally simulate an accident
            if random.random() < 0.05:
                accident_event = {
                    "intersection_id": int_id,
                    "timestamp": time.time(),
                    "type": "ACCIDENT",
                    "confidence": random.uniform(0.8, 0.99),
                    "severity": "HIGH",
                    "message": "Potential collision detected in lane 2"
                }
                producer.send(TOPIC, accident_event)
                print(f"!!! Accident detected at {int_id} !!!")

        producer.flush()
        time.sleep(5)

if __name__ == "__main__":
    simulate_detections()
