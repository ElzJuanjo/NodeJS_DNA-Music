import type { ISedeRepository } from "../../../domain/repositories/ISedeRepository";
import type { CreateSedeDTO } from "../../dto/sede/SedeDTO";

export class CreateSedeUseCase {
  constructor(private readonly sedeRepo: ISedeRepository) {}

  async execute(dto: CreateSedeDTO) {
    return this.sedeRepo.create(dto);
  }
}
