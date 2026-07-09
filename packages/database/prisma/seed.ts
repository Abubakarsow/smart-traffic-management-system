import { PrismaClient } from "@prisma/client";
import * as crypto from "crypto";

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

async function main() {
  console.log("🌱 Starting database seed...");

  // 1. Clean existing data
  console.log("Cleaning existing database records...");
  await prisma.telemetry.deleteMany({});
  await prisma.alert.deleteMany({});
  await prisma.incident.deleteMany({});
  await prisma.camera.deleteMany({});
  await prisma.sensor.deleteMany({});
  await prisma.signal.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.intersection.deleteMany({});
  await prisma.tenant.deleteMany({});

  // 2. Create Tenant
  console.log("Creating Tenant...");
  const tenant = await prisma.tenant.create({
    data: {
      id: "tenant-nexora-city",
      name: "Nexora City Operations",
      contactEmail: "ops@nexora.tech",
    },
  });

  // 3. Create Users
  console.log("Creating Users...");
  const users = [
    {
      email: "root.super@nexora.tech",
      name: "ROOT SUPER ADMIN",
      passwordHash: hashPassword("RootSuper@2026"),
      role: "SUPER_ADMIN" as const,
    },
    {
      email: "super@nexora.tech",
      name: "SUPER ADMIN",
      passwordHash: hashPassword("super123"),
      role: "SUPER_ADMIN" as const,
    },
    {
      email: "admin@nexora.tech",
      name: "ADMINISTRATOR",
      passwordHash: hashPassword("admin123"),
      role: "ADMIN" as const,
    },
    {
      email: "operator@nexora.tech",
      name: "OPERATOR",
      passwordHash: hashPassword("operator123"),
      role: "OPERATOR" as const,
    },
  ];

  for (const u of users) {
    await prisma.user.create({
      data: {
        tenantId: tenant.id,
        email: u.email,
        passwordHash: u.passwordHash,
        role: u.role,
      },
    });
  }

  // 4. Create Intersections
  console.log("Creating Intersections...");
  const intersectionsData = [
    {
      id: "int-001",
      name: "Times Square (42nd & Broadway)",
      city: "New York",
      region: "Manhattan",
      latitude: 40.7580,
      longitude: -73.9855,
      status: "ACTIVE" as const,
    },
    {
      id: "int-002",
      name: "Grand Central (42nd & Park)",
      city: "New York",
      region: "Manhattan",
      latitude: 40.7527,
      longitude: -73.9772,
      status: "ACTIVE" as const,
    },
    {
      id: "int-003",
      name: "Central Park South (59th & 5th)",
      city: "New York",
      region: "Manhattan",
      latitude: 40.7644,
      longitude: -73.9730,
      status: "ACTIVE" as const,
    },
  ];

  const intersections = [];
  for (const item of intersectionsData) {
    const inter = await prisma.intersection.create({
      data: {
        ...item,
        tenantId: tenant.id,
      },
    });
    intersections.push(inter);
  }

  // 5. Create Devices per Intersection (Cameras, Sensors, Signals)
  console.log("Creating Cameras, Sensors, and Signals...");
  for (const inter of intersections) {
    // Cameras
    await prisma.camera.create({
      data: {
        intersectionId: inter.id,
        rtspUrl: `rtsp://stream.nexora.tech/live/${inter.id}-cam1`,
        direction: "NORTH",
        isAiEnabled: inter.id !== "int-003",
      },
    });

    // Sensors
    await prisma.sensor.create({
      data: {
        intersectionId: inter.id,
        type: "INDUCTIVE_LOOP",
      },
    });

    // Signals
    await prisma.signal.create({
      data: {
        intersectionId: inter.id,
        currentPhase: inter.id === "int-001" ? "RED" : "GREEN",
      },
    });
  }

  // 6. Create Initial Incident
  console.log("Creating Incidents...");
  await prisma.incident.create({
    data: {
      intersectionId: "int-001",
      type: "ACCIDENT",
      severity: "CRITICAL",
      status: "UNVERIFIED",
    },
  });

  console.log("🎉 Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
