import { Router } from "express";
import rateLimit from "express-rate-limit";
import type { AuthController } from "../controllers/AuthController";
import { authenticate } from "../../infra/middleware/authenticate";
import { authorize } from "../../infra/middleware/authorize";
import { env } from "../../infra/config/env";

// Rate limiter específico para auth — más estricto que el global.
// 10 intentos por IP en una ventana de 15 minutos.
// Responde 429 con un mensaje genérico.
const authLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.rateLimitMax,
  message: { message: "Demasiados intentos. Intenta de nuevo más tarde." },
  standardHeaders: true,  // incluye RateLimit-* headers (RFC 6585)
  legacyHeaders: false,
});

export function createAuthRouter(controller: AuthController) {
  const router = Router();

  // Solo ADMIN puede crear nuevos usuarios.
  // En un ERP interno, los operadores no se auto-registran.
  router.post(
    "/register",
    authenticate,
    authorize(["ADMIN"]),
    controller.register
  );

  // Login es público pero con rate limiting agresivo.
  router.post("/login", authLimiter, controller.login);

  return router;
}
