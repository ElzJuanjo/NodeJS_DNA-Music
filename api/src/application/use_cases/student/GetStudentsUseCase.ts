import type { IStudentRepository } from "../../../domain/repositories/IStudentRepository";
import type { Student } from "../../../domain/entities/Student";
import type { UserRole } from "../../../domain/entities/User";

interface Requester {
  role: UserRole;
  sedeId: string | null;
}

export class GetStudentsUseCase {
  constructor(private readonly studentRepo: IStudentRepository) {}

  async execute(requester: Requester): Promise<Student[]> {
    // OPERADOR solo ve los estudiantes de su propia sede.
    // Si fuera ADMIN, sedeId es undefined → devuelve todos.
    if (requester.role === "OPERADOR") {
      return this.studentRepo.findAll(requester.sedeId ?? undefined);
    }
    return this.studentRepo.findAll();
  }
}
