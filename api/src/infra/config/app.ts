import express from "express";
import helmet from "helmet";
import cors from "cors";
import { env } from "./env";
import { errorHandler } from "../middleware/errorHandler";
import { createAuthRouter } from "../../interfaces/routes/authRoutes";
import { authController } from "../../interfaces/dependencies/container";

export function createApp() {
  const app = express();

  app.use(helmet());

  app.use(
    cors({
      origin:
        env.nodeEnv === "production"
          ? process.env["FRONTEND_URL"]
          : "http://localhost:5173",
      credentials: true,
    })
  );

  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));

  // Health check público
  app.get("/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Rutas de auth
  app.use("/api/auth", createAuthRouter(authController));

  // El error handler SIEMPRE va último.
  // Express identifica un error handler por tener 4 parámetros (err, req, res, next).
  // Si lo pones antes de las rutas, los errores de esas rutas no llegan aquí.
  app.use(errorHandler);

  return app;
}
