import { Router } from "express";
import type { StudentController } from "../controllers/StudentController";
import { authenticate } from "../../infra/middleware/authenticate";

export function createStudentRouter(controller: StudentController) {
  const router = Router();

  // Todos los endpoints requieren token válido.
  // El aislamiento por rol (ADMIN ve todos, OPERADOR solo su sede)
  // se aplica en los use cases, no aquí. Las rutas son simétricas.
  router.use(authenticate);

  router.get("/", controller.getAll);
  router.get("/:id", controller.getById);
  router.post("/", controller.create);
  router.put("/:id", controller.update);
  router.delete("/:id", controller.delete);

  return router;
}
