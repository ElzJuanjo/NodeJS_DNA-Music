import type { IStudentRepository } from "../../../domain/repositories/IStudentRepository";
import type { Student } from "../../../domain/entities/Student";
import type { UpdateStudentDTO } from "../../dto/student/StudentDTO";
import type { UserRole } from "../../../domain/entities/User";
import { NotFoundError, ForbiddenError, ConflictError } from "../../../common/errors";

interface Requester {
  role: UserRole;
  sedeId: string | null;
}

export class UpdateStudentUseCase {
  constructor(private readonly studentRepo: IStudentRepository) {}

  async execute(id: string, dto: UpdateStudentDTO, requester: Requester): Promise<Student> {
    const student = await this.studentRepo.findById(id);
    if (!student) throw new NotFoundError("Estudiante no encontrado");

    if (requester.role === "OPERADOR" && student.sedeId !== requester.sedeId) {
      throw new ForbiddenError("No tienes acceso a este estudiante");
    }

    // excludeId evita falsos positivos cuando el estudiante actualiza su propio email/documento
    if (dto.email && (await this.studentRepo.emailExists(dto.email, id))) {
      throw new ConflictError("Ya existe un estudiante con ese email");
    }

    if (dto.documentId && (await this.studentRepo.documentIdExists(dto.documentId, id))) {
      throw new ConflictError("Ya existe un estudiante con ese número de documento");
    }

    return this.studentRepo.update(id, dto);
  }
}
