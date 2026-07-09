from fastapi import FastAPI, HTTPException
import uvicorn
import os
import json
from kafka import KafkaProducer
from models.lstm_predictor import LSTMPredictor

app = FastAPI(
    title="Nexora STMS AI Orchestrator",
    description="Enterprise-grade AI orchestration for predictive urban mobility",
    version="1.0.0"
)

# Initialize Kafka Producer
_producer = None

def get_producer():
    global _producer
    if _producer is not None:
        return _producer
    try:
        _producer = KafkaProducer(
            bootstrap_servers=[os.environ.get("KAFKA_BROKERS", "localhost:9092")],
            value_serializer=lambda v: json.dumps(v).encode('utf-8'),
            request_timeout_ms=5000,
            retry_backoff_ms=1000
        )
        return _producer
    except Exception as e:
        print(f"⚠️ Kafka not available yet: {e}")
        return None

# Initialize models
predictor = LSTMPredictor()

@app.get("/health")
def health_check():
    return {"status": "ok", "service": "ai-orchestrator", "models_loaded": ["LSTM_Congestion"]}

@app.post("/predict/congestion")
async def predict_congestion(intersection_id: str):
    try:
        result = predictor.predict(intersection_id)
        
        # Broadcast prediction to the ecosystem
        p = get_producer()
        if p:
            p.send("congestion-predictions", result)
        
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
