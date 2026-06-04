import type { Request, Response, NextFunction } from "express";
import { AppError } from "../../common/errors";
import { ZodError } from "zod";

// El error handler global de Express necesita exactamente 4 parámetros.
// Express lo detecta por la aridad (número de argumentos) de la función.
// Si pones solo 3, Express no lo trata como error handler.
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
) {
  // Errores de validación de Zod (esquema inválido)
  if (err instanceof ZodError) {
    const messages = err.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`);
    res.status(400).json({ message: "Datos inválidos", errors: messages });
    return;
  }

  // Errores de negocio (los que nosotros lanzamos)
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ message: err.message });
    return;
  }

  // Errores inesperados: logueamos internamente pero NO exponemos detalles al cliente.
  // Exponer stack traces o mensajes internos es una vulnerabilidad de información.
  console.error("[Unhandled Error]", err);
  res.status(500).json({ message: "Error interno del servidor" });
}
