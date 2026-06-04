import type { IStudentRepository } from "../../../domain/repositories/IStudentRepository";
import type { UserRole } from "../../../domain/entities/User";
import { NotFoundError, ForbiddenError } from "../../../common/errors";

interface Requester {
  role: UserRole;
  sedeId: string | null;
}

export class DeleteStudentUseCase {
  constructor(private readonly studentRepo: IStudentRepository) {}

  async execute(id: string, requester: Requester): Promise<void> {
    const student = await this.studentRepo.findById(id);
    if (!student) throw new NotFoundError("Estudiante no encontrado");

    if (requester.role === "OPERADOR" && student.sedeId !== requester.sedeId) {
      throw new ForbiddenError("No tienes acceso a este estudiante");
    }

    await this.studentRepo.softDelete(id);
  }
}
