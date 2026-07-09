import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import * as crypto from 'crypto';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'nexora-secret-key-12345';

let prisma: any = null;

try {
  // Keep auth usable even before Prisma Client/database setup is ready.
  const { PrismaClient } = require('@prisma/client');
  prisma = new PrismaClient();
} catch (err) {
  console.warn('Prisma Client unavailable, using in-memory authentication fallback only.', err);
}

function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// Fallback in-memory credentials if PostgreSQL is not available
const fallbackUsers = [
  { id: 'usr-root-super', email: 'root.super@nexora.tech', name: 'ROOT SUPER ADMIN', role: 'super_admin', passwordHash: hashPassword('RootSuper@2026') },
  { id: 'usr-super', email: 'super@nexora.tech', name: 'SUPER ADMIN', role: 'super_admin', passwordHash: hashPassword('super123') },
  { id: 'usr-admin', email: 'admin@nexora.tech', name: 'ADMINISTRATOR', role: 'admin', passwordHash: hashPassword('admin123') },
  { id: 'usr-operator', email: 'operator@nexora.tech', name: 'OPERATOR', role: 'operator', passwordHash: hashPassword('operator123') },
];

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'auth-service' });
});

app.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const hashedPassword = hashPassword(password);

  try {
    // Attempt database check
    const dbUser = await prisma?.user.findUnique({
      where: { email },
    });

    if (dbUser) {
      if (dbUser.passwordHash === hashedPassword) {
        // Map database Role (uppercase) to frontend clearance role (lowercase)
        const role = dbUser.role.toLowerCase();
        
        const token = jwt.sign(
          { id: dbUser.id, email: dbUser.email, name: email.split('@')[0].toUpperCase(), role },
          JWT_SECRET,
          { expiresIn: '24h' }
        );

        return res.json({ token, user: { id: dbUser.id, email: dbUser.email, name: email.split('@')[0].toUpperCase(), role } });
      } else {
        return res.status(401).json({ error: 'Invalid passphrase' });
      }
    }
  } catch (err) {
    console.warn('⚠️ Database connection failed, falling back to local memory authentication...', err);
  }

  // Fallback memory check
  const fallbackUser = fallbackUsers.find(u => u.email === email);
  if (fallbackUser) {
    if (fallbackUser.passwordHash === hashedPassword) {
      const token = jwt.sign(
        { id: fallbackUser.id, email: fallbackUser.email, name: fallbackUser.name, role: fallbackUser.role },
        JWT_SECRET,
        { expiresIn: '24h' }
      );
      return res.json({ token, user: { id: fallbackUser.id, email: fallbackUser.email, name: fallbackUser.name, role: fallbackUser.role } });
    } else {
      return res.status(401).json({ error: 'Invalid passphrase' });
    }
  }

  return res.status(401).json({ error: 'Invalid credentials' });
});

app.listen(PORT, () => {
  console.log(`🚀 Auth service running on port ${PORT}`);
});
