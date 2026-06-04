import express from "express";
import helmet from "helmet";
import cors from "cors";
import { env } from "./env";

export function createApp() {
  const app = express();

  // Helmet añade ~15 headers de seguridad en una sola llamada:
  // X-Content-Type-Options, X-Frame-Options, HSTS, CSP, etc.
  app.use(helmet());

  // CORS: permite peticiones solo desde el frontend.
  // En producción reemplazar con la URL real del frontend.
  app.use(
    cors({
      origin:
        env.nodeEnv === "production"
          ? process.env["FRONTEND_URL"]
          : "http://localhost:5173",
      credentials: true,
    })
  );

  // Parseo de JSON. El limit evita ataques de payload gigante.
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));

  // Health check — no requiere autenticación, útil para el deploy.
  app.get("/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  return app;
}
