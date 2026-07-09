import express from 'express';
import cors from 'cors';
import { Kafka } from 'kafkajs';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const prisma = new PrismaClient();

// In-memory fallback database for active developer testing without Postgres
interface IncidentMemory {
  id: string;
  intersectionId: string;
  type: string;
  severity: string;
  status: string;
  createdAt: Date;
  resolvedAt?: Date;
  intersectionName?: string;
  aiConfidence?: number;
}

const inMemoryIncidents: IncidentMemory[] = [
  {
    id: "inc-fallback-1",
    intersectionId: "int-001",
    type: "ACCIDENT",
    severity: "CRITICAL",
    status: "UNVERIFIED",
    createdAt: new Date(Date.now() - 120000), // 2 mins ago
    intersectionName: "Times Square (42nd & Broadway)",
    aiConfidence: 98
  },
  {
    id: "inc-fallback-2",
    intersectionId: "int-002",
    type: "CONGESTION",
    severity: "HIGH",
    status: "ACTIVE",
    createdAt: new Date(Date.now() - 900000), // 15 mins ago
    intersectionName: "Grand Central (42nd & Park)",
    aiConfidence: 100
  }
];

// Kafka Setup
let producer: any = null;
const kafka = new Kafka({
  clientId: 'incident-manager',
  brokers: [process.env.KAFKA_BROKERS || 'localhost:9092'],
  connectionTimeout: 3000,
});

const consumer = kafka.consumer({ groupId: 'incident-group' });

const publishIncidentAlert = async (incident: any) => {
  const alertPayload = {
    id: incident.id,
    type: incident.type === 'ACCIDENT' ? 'Severe Collision' : incident.type === 'CONGESTION' ? 'Congestion Alert' : 'Roadwork Alert',
    location: incident.intersectionName || incident.intersection?.name || incident.intersectionId,
    time: incident.createdAt,
    severity: incident.severity.toLowerCase(),
    aiConfidence: incident.aiConfidence || 95,
    status: incident.status.toLowerCase(),
  };

  console.log('Publishing incident status change:', alertPayload);

  if (producer) {
    try {
      await producer.send({
        topic: 'incident-alerts',
        messages: [{ value: JSON.stringify(alertPayload) }],
      });
      console.log('Incident status change published to Kafka');
    } catch (e) {
      console.warn('⚠️ Failed to publish to Kafka:', e);
    }
  }
};

const runKafka = async () => {
  try {
    const p = kafka.producer();
    await p.connect();
    producer = p;
    console.log('✅ Incident Manager Kafka Producer connected');

    await consumer.connect();
    await consumer.subscribe({ topic: 'cv-detections', fromBeginning: false });
    console.log('✅ Incident Manager Kafka Consumer connected');

    await consumer.run({
      eachMessage: async ({ message }) => {
        try {
          const event = JSON.parse(message.value?.toString() || '{}');
          console.log('Incident Manager received cv-detection event:', event);

          if (event.type === 'ACCIDENT' && event.confidence > 0.8) {
            console.log('High confidence accident detected. Saving incident...');
            const newIncidentData = {
              intersectionId: event.intersection_id || 'int-001',
              type: 'ACCIDENT' as const,
              severity: 'CRITICAL' as const,
              status: 'UNVERIFIED' as const,
            };

            let savedIncident: any = null;
            try {
              savedIncident = await prisma.incident.create({
                data: newIncidentData,
                include: { intersection: true }
              });
            } catch (dbErr) {
              console.warn('⚠️ DB insert failed during event consumption, storing in-memory...');
              savedIncident = {
                id: `inc-mem-${Math.floor(1000 + Math.random() * 9000)}`,
                ...newIncidentData,
                createdAt: new Date(),
                intersectionName: event.intersection_id === 'int-002' ? 'Grand Central (42nd & Park)' : 'Times Square (42nd & Broadway)',
                aiConfidence: Math.round(event.confidence * 100)
              };
              inMemoryIncidents.unshift(savedIncident);
            }

            await publishIncidentAlert(savedIncident);
          }
        } catch (msgErr) {
          console.error('Error handling message:', msgErr);
        }
      },
    });
  } catch (err) {
    console.warn('⚠️ Kafka broker is offline. Incident Manager running in simulated standalone mode.');
  }
};

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'incident-manager' });
});

// REST API for incidents
app.get('/incidents', async (req, res) => {
  try {
    const dbIncidents = await prisma.incident.findMany({
      include: { intersection: true },
      orderBy: { createdAt: 'desc' },
    });

    const mapped = dbIncidents.map(inc => ({
      id: inc.id,
      type: inc.type === 'ACCIDENT' ? 'Severe Collision' : inc.type === 'CONGESTION' ? 'Congestion Alert' : 'Roadwork Alert',
      location: inc.intersection?.name || inc.intersectionId,
      time: inc.createdAt,
      severity: inc.severity.toLowerCase(),
      aiConfidence: 95, // Mock confidence for seeded
      status: inc.status.toLowerCase(),
    }));

    return res.json(mapped);
  } catch (dbErr) {
    console.warn('⚠️ DB query failed, returning in-memory incidents...');
    const mappedFallback = inMemoryIncidents.map(inc => ({
      id: inc.id,
      type: inc.type === 'ACCIDENT' ? 'Severe Collision' : inc.type === 'CONGESTION' ? 'Congestion Alert' : 'Roadwork Alert',
      location: inc.intersectionName || inc.intersectionId,
      time: inc.createdAt,
      severity: inc.severity.toLowerCase(),
      aiConfidence: inc.aiConfidence || 90,
      status: inc.status.toLowerCase(),
    }));
    return res.json(mappedFallback);
  }
});

// Verify incident
app.post('/incidents/:id/verify', async (req, res) => {
  const { id } = req.params;
  console.log(`Verifying incident ${id}`);

  try {
    const updated = await prisma.incident.update({
      where: { id },
      data: { status: 'ACTIVE' },
      include: { intersection: true }
    });

    const mapped = {
      id: updated.id,
      type: updated.type,
      severity: updated.severity,
      status: updated.status,
      createdAt: updated.createdAt,
      intersectionName: updated.intersection?.name
    };

    await publishIncidentAlert(mapped);
    return res.json({ success: true, incident: mapped });
  } catch (dbErr) {
    // In memory fallback
    const incident = inMemoryIncidents.find(i => i.id === id);
    if (incident) {
      incident.status = 'ACTIVE';
      await publishIncidentAlert(incident);
      return res.json({ success: true, incident });
    }
    return res.status(404).json({ error: 'Incident not found' });
  }
});

// Resolve incident
app.post('/incidents/:id/resolve', async (req, res) => {
  const { id } = req.params;
  console.log(`Resolving incident ${id}`);

  try {
    const updated = await prisma.incident.update({
      where: { id },
      data: { status: 'RESOLVED', resolvedAt: new Date() },
      include: { intersection: true }
    });

    const mapped = {
      id: updated.id,
      type: updated.type,
      severity: updated.severity,
      status: updated.status,
      createdAt: updated.createdAt,
      intersectionName: updated.intersection?.name
    };

    await publishIncidentAlert(mapped);
    return res.json({ success: true, incident: mapped });
  } catch (dbErr) {
    // In memory fallback
    const incident = inMemoryIncidents.find(i => i.id === id);
    if (incident) {
      incident.status = 'RESOLVED';
      incident.resolvedAt = new Date();
      await publishIncidentAlert(incident);
      return res.json({ success: true, incident });
    }
    return res.status(404).json({ error: 'Incident not found' });
  }
});

app.listen(port, () => {
  console.log(`🚀 Incident Manager running on port ${port}`);
  runKafka().catch(console.error);
});
