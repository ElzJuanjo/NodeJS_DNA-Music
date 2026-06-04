import type { ISedeRepository } from "../../../domain/repositories/ISedeRepository";
import { NotFoundError } from "../../../common/errors";

export class GetSedeByIdUseCase {
  constructor(private readonly sedeRepo: ISedeRepository) {}

  async execute(id: string) {
    const sede = await this.sedeRepo.findById(id);
    if (!sede) throw new NotFoundError("Sede no encontrada");
    return sede;
  }
}
