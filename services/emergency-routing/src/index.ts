import express from 'express';
import cors from 'cors';
import { Kafka } from 'kafkajs';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = process.env.PORT || 3004;

app.use(cors());
app.use(express.json());

const kafka = new Kafka({
  clientId: 'emergency-routing',
  brokers: [process.env.KAFKA_BROKERS || 'localhost:9092'],
});

const producer = kafka.producer();
const consumer = kafka.consumer({ groupId: 'emergency-group' });

const runKafka = async () => {
  await producer.connect();
  await consumer.connect();
  
  await consumer.subscribe({ topic: 'emergency-dispatches', fromBeginning: false });

  await consumer.run({
    eachMessage: async ({ message }) => {
      const dispatch = JSON.parse(message.value?.toString() || '{}');
      console.log('🚑 Emergency Dispatch received:', dispatch);

      // Priority Path Calculation (Mocking 3 intersections in the path)
      const path = [dispatch.start_node, "int-mid-44", dispatch.end_node];
      
      console.log(`Calculating Green Wave for path: ${path.join(' -> ')}`);

      for (const intersectionId of path) {
        const signalCommand = {
          intersection_id: intersectionId,
          action: 'EMERGENCY_PRIORITY',
          vehicle_id: dispatch.vehicle_id,
          timestamp: Date.now(),
        };

        // Send command to signal-optimizer
        await producer.send({
          topic: 'signal-commands',
          messages: [{ value: JSON.stringify(signalCommand) }],
        });

        console.log(`📡 Priority command sent for intersection ${intersectionId}`);
      }
    },
  });
};

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'emergency-routing' });
});

app.listen(port, () => {
  console.log(`Emergency Routing Service running on port ${port}`);
  runKafka().catch(console.error);
});
