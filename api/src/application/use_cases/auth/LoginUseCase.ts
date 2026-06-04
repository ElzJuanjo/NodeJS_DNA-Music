import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { IUserRepository } from "../../../domain/repositories/IUserRepository";
import type { LoginDTO } from "../../dto/auth/LoginDTO";
import { UnauthorizedError } from "../../../common/errors";
import { env } from "../../../infra/config/env";

// Hash pre-computado para mantener tiempos de respuesta uniformes.
// Sin esto: si el email no existe → retornamos rápido (sin bcrypt).
// Si existe → tardamos ~80ms (con bcrypt). Un atacante mide esa diferencia.
// Con el dummy hash: siempre ejecutamos bcrypt, siempre tardamos ~80ms.
const DUMMY_HASH =
  "$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewsaeSKk8.Kf4e5O";

export class LoginUseCase {
  constructor(private readonly userRepo: IUserRepository) {}

  async execute(dto: LoginDTO) {
    const user = await this.userRepo.findByEmail(dto.email);

    // Siempre ejecutamos bcrypt para que el tiempo sea uniforme
    const hashToCompare = user?.passwordHash ?? DUMMY_HASH;
    const passwordMatches = await bcrypt.compare(dto.password, hashToCompare);

    // Verificamos ambas condiciones juntas, nunca por separado,
    // para no revelar si el email existe o no
    if (!user || !passwordMatches) {
      throw new UnauthorizedError("Credenciales inválidas");
    }

    const token = jwt.sign(
      {
        sub: user.id,
        email: user.email,
        role: user.role,
        sedeId: user.sedeId,
      },
      env.jwtSecret,
      { expiresIn: env.jwtExpiresIn as jwt.SignOptions["expiresIn"] }
    );

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        sedeId: user.sedeId,
      },
    };
  }
}
