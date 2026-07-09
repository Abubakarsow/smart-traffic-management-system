import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { Kafka } from 'kafkajs';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

const port = process.env.PORT || 3005;

// Kafka Setup
const kafka = new Kafka({
  clientId: 'realtime-service',
  brokers: [process.env.KAFKA_BROKERS || 'localhost:9092'],
});

const consumer = kafka.consumer({ groupId: 'realtime-group' });

const runKafka = async () => {
  await consumer.connect();
  await consumer.subscribe({ topic: 'cv-detections', fromBeginning: false });
  await consumer.subscribe({ topic: 'incident-alerts', fromBeginning: false });
  await consumer.subscribe({ topic: 'congestion-predictions', fromBeginning: false });
  await consumer.subscribe({ topic: 'signal-commands', fromBeginning: false });
  
  // Subscribe to IoT telemetry topics
  await consumer.subscribe({ topic: 'iot-telemetry-drone', fromBeginning: false });
  await consumer.subscribe({ topic: 'iot-telemetry-cctv', fromBeginning: false });
  await consumer.subscribe({ topic: 'iot-telemetry-sensor', fromBeginning: false });
  await consumer.subscribe({ topic: 'iot-telemetry-v2x', fromBeginning: false });
  await consumer.subscribe({ topic: 'iot-telemetry-radar', fromBeginning: false });
  await consumer.subscribe({ topic: 'iot-status-changes', fromBeginning: false });
  
  await consumer.run({
    eachMessage: async ({ topic, message }) => {
      const data = JSON.parse(message.value?.toString() || '{}');
      console.log(`Forwarding event from ${topic}:`, data.deviceId || data.id || 'unknown');
      
      // Emit to all connected clients
      io.emit(topic, data);
    },
  });
};

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

httpServer.listen(port, () => {
  console.log(`Real-time WebSocket Service running on port ${port}`);
  runKafka().catch(console.error);
});
