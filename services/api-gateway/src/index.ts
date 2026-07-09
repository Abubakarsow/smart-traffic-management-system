import express from 'express';
import cors from 'cors';
import proxy from 'express-http-proxy';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = process.env.PORT || 3100;

app.use(cors());
app.use(express.json());

// Service Routing Table
const services = {
  auth: process.env.AUTH_SERVICE_URL || 'http://localhost:4000',
  incidents: process.env.INCIDENT_SERVICE_URL || 'http://localhost:3001',
  ai: process.env.AI_SERVICE_URL || 'http://localhost:8000',
  realtime: process.env.REALTIME_SERVICE_URL || 'http://localhost:3005',
};

app.post('/auth/login', async (req, res) => {
  try {
    const response = await fetch(`${services.auth}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body),
    });

    const data = await response.json().catch(() => ({}));
    return res.status(response.status).json(data);
  } catch (err) {
    console.error('Auth proxy failed:', err);
    return res.status(502).json({ error: 'Authentication service unavailable' });
  }
});

app.use('/auth', proxy(services.auth));
app.use('/incidents', proxy(services.incidents));
app.use('/ai', proxy(services.ai));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'api-gateway' });
});

app.listen(port, () => {
  console.log(`🚀 Nexora STMS API Gateway running on port ${port}`);
});
