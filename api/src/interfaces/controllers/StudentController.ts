import type { Request, Response } from "express";
import type { GetStudentsUseCase } from "../../application/use_cases/student/GetStudentsUseCase";
import type { GetStudentByIdUseCase } from "../../application/use_cases/student/GetStudentByIdUseCase";
import type { CreateStudentUseCase } from "../../application/use_cases/student/CreateStudentUseCase";
import type { UpdateStudentUseCase } from "../../application/use_cases/student/UpdateStudentUseCase";
import type { DeleteStudentUseCase } from "../../application/use_cases/student/DeleteStudentUseCase";
import { CreateStudentSchema, UpdateStudentSchema } from "../../application/dto/student/StudentDTO";
import { UnauthorizedError } from "../../common/errors";

export class StudentController {
  constructor(
    private readonly getStudentsUC: GetStudentsUseCase,
    private readonly getStudentByIdUC: GetStudentByIdUseCase,
    private readonly createStudentUC: CreateStudentUseCase,
    private readonly updateStudentUC: UpdateStudentUseCase,
    private readonly deleteStudentUC: DeleteStudentUseCase
  ) {}

  getAll = async (req: Request, res: Response) => {
    if (!req.user) throw new UnauthorizedError("Token requerido");
    const students = await this.getStudentsUC.execute(req.user);
    res.json(students);
  };

  getById = async (req: Request, res: Response) => {
    if (!req.user) throw new UnauthorizedError("Token requerido");
    const { id } = req.params as { id: string };
    const student = await this.getStudentByIdUC.execute(id, req.user);
    res.json(student);
  };

  create = async (req: Request, res: Response) => {
    if (!req.user) throw new UnauthorizedError("Token requerido");
    const dto = CreateStudentSchema.parse(req.body);
    const student = await this.createStudentUC.execute(dto, req.user);
    res.status(201).json(student);
  };

  update = async (req: Request, res: Response) => {
    if (!req.user) throw new UnauthorizedError("Token requerido");
    const { id } = req.params as { id: string };
    const dto = UpdateStudentSchema.parse(req.body);
    const student = await this.updateStudentUC.execute(id, dto, req.user);
    res.json(student);
  };

  delete = async (req: Request, res: Response) => {
    if (!req.user) throw new UnauthorizedError("Token requerido");
    const { id } = req.params as { id: string };
    await this.deleteStudentUC.execute(id, req.user);
    res.status(204).send();
  };
}
