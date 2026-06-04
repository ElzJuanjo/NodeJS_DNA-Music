import { Router } from "express";
import type { SedeController } from "../controllers/SedeController";
import { authenticate } from "../../infra/middleware/authenticate";
import { authorize } from "../../infra/middleware/authorize";

export function createSedeRouter(controller: SedeController) {
  const router = Router();

  // Todos los endpoints requieren autenticación
  router.use(authenticate);

  // Lectura: cualquier usuario autenticado (ADMIN u OPERADOR necesita ver sedes)
  router.get("/", controller.getAll);
  router.get("/:id", controller.getById);

  // Escritura: solo ADMIN
  router.post("/", authorize(["ADMIN"]), controller.create);
  router.put("/:id", authorize(["ADMIN"]), controller.update);
  router.delete("/:id", authorize(["ADMIN"]), controller.delete);

  return router;
}
