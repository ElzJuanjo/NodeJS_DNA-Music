import type { IStudentRepository } from "../../../domain/repositories/IStudentRepository";
import type { Student } from "../../../domain/entities/Student";
import type { CreateStudentDTO } from "../../dto/student/StudentDTO";
import type { UserRole } from "../../../domain/entities/User";
import { ConflictError, ValidationError } from "../../../common/errors";

interface Requester {
  role: UserRole;
  sedeId: string | null;
}

export class CreateStudentUseCase {
  constructor(private readonly studentRepo: IStudentRepository) {}

  async execute(dto: CreateStudentDTO, requester: Requester): Promise<Student> {
    let sedeId = dto.sedeId;

    if (requester.role === "OPERADOR") {
      if (!requester.sedeId) throw new ValidationError("Operador sin sede asignada");
      // El OPERADOR no puede elegir la sede: siempre es la suya.
      // Aunque envíe otro sedeId en el body, lo sobreescribimos aquí.
      // Esto previene escalada de privilegios por manipulación del payload.
      sedeId = requester.sedeId;
    }

    if (await this.studentRepo.emailExists(dto.email)) {
      throw new ConflictError("Ya existe un estudiante con ese email");
    }

    if (await this.studentRepo.documentIdExists(dto.documentId)) {
      throw new ConflictError("Ya existe un estudiante con ese número de documento");
    }

    return this.studentRepo.create({ ...dto, sedeId });
  }
}
