import type { IStudentRepository } from "../../../domain/repositories/IStudentRepository";
import type { Student } from "../../../domain/entities/Student";
import type { UserRole } from "../../../domain/entities/User";
import { NotFoundError, ForbiddenError } from "../../../common/errors";

interface Requester {
  role: UserRole;
  sedeId: string | null;
}

export class GetStudentByIdUseCase {
  constructor(private readonly studentRepo: IStudentRepository) {}

  async execute(id: string, requester: Requester): Promise<Student> {
    const student = await this.studentRepo.findById(id);
    if (!student) throw new NotFoundError("Estudiante no encontrado");

    // Devolvemos 403 si el OPERADOR intenta ver un estudiante de otra sede.
    // Importante: no devolvemos 404 porque revelaría que el ID existe.
    // Sin embargo, para este dominio académico el 403 es aceptable.
    if (requester.role === "OPERADOR" && student.sedeId !== requester.sedeId) {
      throw new ForbiddenError("No tienes acceso a este estudiante");
    }

    return student;
  }
}
