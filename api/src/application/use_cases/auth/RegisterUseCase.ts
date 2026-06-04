import bcrypt from "bcryptjs";
import type { IUserRepository } from "../../../domain/repositories/IUserRepository";
import type { RegisterDTO } from "../../dto/auth/RegisterDTO";
import { ConflictError, ValidationError } from "../../../common/errors";

const BCRYPT_ROUNDS = 12;

export class RegisterUseCase {
  constructor(private readonly userRepo: IUserRepository) {}

  async execute(dto: RegisterDTO) {
    // Validación de negocio: un OPERADOR siempre debe tener sede asignada
    if (dto.role === "OPERADOR" && !dto.sedeId) {
      throw new ValidationError("Un OPERADOR debe tener una sede asignada");
    }

    const alreadyExists = await this.userRepo.emailExists(dto.email);
    if (alreadyExists) {
      throw new ConflictError("Ya existe un usuario con ese email");
    }

    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);

    const user = await this.userRepo.create({
      name: dto.name,
      email: dto.email,
      passwordHash,
      role: dto.role,
      sedeId: dto.sedeId ?? null,
    });

    // Nunca devolvemos el hash al cliente
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      sedeId: user.sedeId,
    };
  }
}
