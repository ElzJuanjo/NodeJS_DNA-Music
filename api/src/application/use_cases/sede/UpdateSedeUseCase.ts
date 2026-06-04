import type { ISedeRepository } from "../../../domain/repositories/ISedeRepository";
import type { UpdateSedeDTO } from "../../dto/sede/SedeDTO";
import { NotFoundError } from "../../../common/errors";

export class UpdateSedeUseCase {
  constructor(private readonly sedeRepo: ISedeRepository) {}

  async execute(id: string, dto: UpdateSedeDTO) {
    const exists = await this.sedeRepo.findById(id);
    if (!exists) throw new NotFoundError("Sede no encontrada");
    return this.sedeRepo.update(id, dto);
  }
}
