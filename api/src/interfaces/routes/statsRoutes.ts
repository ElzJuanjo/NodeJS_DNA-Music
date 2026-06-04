import { Router } from "express";
import type { StatsController } from "../controllers/StatsController";
import { authenticate } from "../../infra/middleware/authenticate";
import { authorize } from "../../infra/middleware/authorize";

export function createStatsRouter(controller: StatsController) {
  const router = Router();

  // Solo ADMIN puede ver estadísticas globales
  router.get("/", authenticate, authorize(["ADMIN"]), controller.getStats);

  return router;
}
