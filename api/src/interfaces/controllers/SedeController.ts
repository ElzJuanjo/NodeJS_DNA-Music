import type { Request, Response } from "express";
import type { GetSedesUseCase } from "../../application/use_cases/sede/GetSedesUseCase";
import type { GetSedeByIdUseCase } from "../../application/use_cases/sede/GetSedeByIdUseCase";
import type { CreateSedeUseCase } from "../../application/use_cases/sede/CreateSedeUseCase";
import type { UpdateSedeUseCase } from "../../application/use_cases/sede/UpdateSedeUseCase";
import type { DeleteSedeUseCase } from "../../application/use_cases/sede/DeleteSedeUseCase";
import { CreateSedeSchema, UpdateSedeSchema } from "../../application/dto/sede/SedeDTO";

export class SedeController {
  constructor(
    private readonly getSedesUC: GetSedesUseCase,
    private readonly getSedeByIdUC: GetSedeByIdUseCase,
    private readonly createSedeUC: CreateSedeUseCase,
    private readonly updateSedeUC: UpdateSedeUseCase,
    private readonly deleteSedeUC: DeleteSedeUseCase
  ) {}

  getAll = async (_req: Request, res: Response) => {
    const sedes = await this.getSedesUC.execute();
    res.json(sedes);
  };

  getById = async (req: Request, res: Response) => {
    const { id } = req.params as { id: string };
    const sede = await this.getSedeByIdUC.execute(id);
    res.json(sede);
  };

  create = async (req: Request, res: Response) => {
    const dto = CreateSedeSchema.parse(req.body);
    const sede = await this.createSedeUC.execute(dto);
    res.status(201).json(sede);
  };

  update = async (req: Request, res: Response) => {
    const { id } = req.params as { id: string };
    const dto = UpdateSedeSchema.parse(req.body);
    const sede = await this.updateSedeUC.execute(id, dto);
    res.json(sede);
  };

  delete = async (req: Request, res: Response) => {
    const { id } = req.params as { id: string };
    await this.deleteSedeUC.execute(id);
    res.status(204).send();
  };
}
