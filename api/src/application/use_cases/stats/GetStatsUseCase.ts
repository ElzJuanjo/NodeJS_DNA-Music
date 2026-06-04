import type { IStatsRepository, GlobalStats } from "../../../domain/repositories/IStatsRepository";

export class GetStatsUseCase {
  constructor(private readonly statsRepo: IStatsRepository) {}

  async execute(): Promise<GlobalStats> {
    return this.statsRepo.getStats();
  }
}
