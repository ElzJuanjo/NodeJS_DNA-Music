import type { ISedeRepository } from "../../../domain/repositories/ISedeRepository";
import { NotFoundError, ValidationError } from "../../../common/errors";

export class DeleteSedeUseCase {
  constructor(private readonly sedeRepo: ISedeRepository) {}

  async execute(id: string) {
    const sede = await this.sedeRepo.findById(id);
    if (!sede) throw new NotFoundError("Sede no encontrada");

    // Regla de negocio: no se puede eliminar una sede con estudiantes activos.
    // Si lo permitiéramos, quedarían estudiantes huérfanos (sin sede válida).
    // Esta validación vive aquí (use case) y no en el repositorio porque es
    // lógica de negocio, no de persistencia.
    const hasStudents = await this.sedeRepo.hasActiveStudents(id);
    if (hasStudents) {
      throw new ValidationError(
        "No se puede eliminar una sede con estudiantes activos. Reasigna o retira los estudiantes primero."
      );
    }

    await this.sedeRepo.softDelete(id);
  }
}
