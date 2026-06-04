import "dotenv/config";
import { PrismaClient, Role, StudentStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Limpiar datos previos en orden de dependencias (FK)
  await prisma.student.deleteMany();
  await prisma.user.deleteMany();
  await prisma.sede.deleteMany();

  // ── Sedes ────────────────────────────────────────────────────────
  const [bogota, medellin, cali] = await Promise.all([
    prisma.sede.create({
      data: { name: "Sede Bogotá", city: "Bogotá", address: "Calle 72 #10-07", isActive: true },
    }),
    prisma.sede.create({
      data: { name: "Sede Medellín", city: "Medellín", address: "Carrera 43A #5A-113", isActive: true },
    }),
    prisma.sede.create({
      data: { name: "Sede Cali", city: "Cali", address: "Av. 6N #23-09", isActive: true },
    }),
  ]);

  console.log("Sedes created:", bogota.name, medellin.name, cali.name);

  // ── Usuarios ─────────────────────────────────────────────────────
  // Usamos bcrypt con cost factor 12.
  // Un cost factor más alto = hash más lento = más difícil de crackear.
  // 12 es el estándar recomendado para producción (10 es mínimo aceptable).
  const saltRounds = 12;

  await Promise.all([
    prisma.user.create({
      data: {
        name: "Administrador DNA Music",
        email: "admin@dnamusic.co",
        passwordHash: await bcrypt.hash("Admin123!", saltRounds),
        role: Role.ADMIN,
        sedeId: null, // ADMIN no tiene sede asignada
      },
    }),
    prisma.user.create({
      data: {
        name: "Operador Bogotá",
        email: "operador.bog@dnamusic.co",
        passwordHash: await bcrypt.hash("Oper123!", saltRounds),
        role: Role.OPERADOR,
        sedeId: bogota.id,
      },
    }),
    prisma.user.create({
      data: {
        name: "Operador Medellín",
        email: "operador.med@dnamusic.co",
        passwordHash: await bcrypt.hash("Oper123!", saltRounds),
        role: Role.OPERADOR,
        sedeId: medellin.id,
      },
    }),
  ]);

  console.log("Users created: admin, operador BOG, operador MED");

  // ── Estudiantes ──────────────────────────────────────────────────
  await Promise.all([
    prisma.student.create({
      data: {
        fullName: "Carlos Andrés Restrepo",
        email: "carlos.restrepo@email.com",
        phone: "3001234567",
        documentId: "1010101010",
        sedeId: bogota.id,
        program: "Guitarra Clásica",
        status: StudentStatus.ACTIVO,
      },
    }),
    prisma.student.create({
      data: {
        fullName: "María Fernanda López",
        email: "maria.lopez@email.com",
        phone: "3102345678",
        documentId: "1020202020",
        sedeId: bogota.id,
        program: "Piano Moderno",
        status: StudentStatus.ACTIVO,
      },
    }),
    prisma.student.create({
      data: {
        fullName: "Jorge Iván Martínez",
        email: "jorge.martinez@email.com",
        phone: "3203456789",
        documentId: "1030303030",
        sedeId: medellin.id,
        program: "Canto Lírico",
        status: StudentStatus.ACTIVO,
      },
    }),
    prisma.student.create({
      data: {
        fullName: "Valentina Gómez",
        email: "valentina.gomez@email.com",
        phone: "3114567890",
        documentId: "1040404040",
        sedeId: medellin.id,
        program: "Violín",
        status: StudentStatus.INACTIVO,
      },
    }),
    prisma.student.create({
      data: {
        fullName: "Sebastián Herrera",
        email: "sebastian.herrera@email.com",
        phone: "3015678901",
        documentId: "1050505050",
        sedeId: cali.id,
        program: "Batería",
        status: StudentStatus.RETIRADO,
      },
    }),
    prisma.student.create({
      data: {
        fullName: "Luisa Fernanda Torres",
        email: "luisa.torres@email.com",
        phone: "3196789012",
        documentId: "1060606060",
        sedeId: cali.id,
        program: "Flauta Traversa",
        status: StudentStatus.ACTIVO,
      },
    }),
  ]);

  console.log("Students created: 6 students across 3 sedes");
  console.log("Seeding completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
