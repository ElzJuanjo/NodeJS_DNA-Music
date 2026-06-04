import type { ISedeRepository } from "../../../domain/repositories/ISedeRepository";

export class GetSedesUseCase {
  constructor(private readonly sedeRepo: ISedeRepository) {}

  async execute() {
    return this.sedeRepo.findAll();
  }
}
