import type { Request, Response } from "express";
import type { GetStatsUseCase } from "../../application/use_cases/stats/GetStatsUseCase";

export class StatsController {
  constructor(private readonly getStatsUC: GetStatsUseCase) {}

  getStats = async (_req: Request, res: Response) => {
    const stats = await this.getStatsUC.execute();
    res.json(stats);
  };
}
