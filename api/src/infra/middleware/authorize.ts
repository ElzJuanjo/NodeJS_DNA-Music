import type { Request, Response, NextFunction } from "express";
import type { UserRole } from "../../domain/entities/User";
import { ForbiddenError, UnauthorizedError } from "../../common/errors";

// Retorna un middleware que verifica que el usuario tenga uno de los roles permitidos.
// Uso: router.post("/sedes", authenticate, authorize(["ADMIN"]), sedeController.create)
export function authorize(allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new UnauthorizedError();
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new ForbiddenError("No tienes permisos para esta acción");
    }

    next();
  };
}
