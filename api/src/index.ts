import { createApp } from "./infra/config/app";
import { env } from "./infra/config/env";
import { prisma } from "./infra/config/database";

async function main() {
  // Verificar conexión a la base de datos antes de arrancar
  await prisma.$connect();
  console.log("Database connected successfully");

  const app = createApp();

  app.listen(env.port, () => {
    console.log(`Server running on http://localhost:${env.port}`);
    console.log(`Environment: ${env.nodeEnv}`);
  });
}

main().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
