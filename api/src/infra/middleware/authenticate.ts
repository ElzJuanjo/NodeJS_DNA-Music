import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { UnauthorizedError } from "../../common/errors";
import type { UserRole } from "../../domain/entities/User";

// Module Augmentation: le decimos a TypeScript que Express.Request ahora tiene
// la propiedad 'user'. Sin esto, TypeScript no sabe que req.user existe y
// daría error en los controllers.
declare global {
  namespace Express {
    interface Request {
      user?: {
        sub: string;
        email: string;
        role: UserRole;
        sedeId: string | null;
      };
    }
  }
}

export function authenticate(req: Request, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    throw new UnauthorizedError("Token requerido");
  }

  const token = authHeader.slice(7); // "Bearer ".length === 7

  try {
    const payload = jwt.verify(token, env.jwtSecret) as Express.Request["user"];
    req.user = payload;
    next();
  } catch {
    // jwt.verify lanza si el token expiró, si la firma no coincide, o si es malformado.
    // No distinguimos el motivo — un atacante no necesita saber cuál fue.
    throw new UnauthorizedError("Token inválido o expirado");
  }
}
