import type { Request, Response } from "express";
import type { RegisterUseCase } from "../../application/use_cases/auth/RegisterUseCase";
import type { LoginUseCase } from "../../application/use_cases/auth/LoginUseCase";
import { RegisterSchema } from "../../application/dto/auth/RegisterDTO";
import { LoginSchema } from "../../application/dto/auth/LoginDTO";

export class AuthController {
  constructor(
    private readonly registerUseCase: RegisterUseCase,
    private readonly loginUseCase: LoginUseCase
  ) {}

  register = async (req: Request, res: Response) => {
    // parse() lanza ZodError si la validación falla.
    // El errorHandler global lo captura y devuelve 400.
    const dto = RegisterSchema.parse(req.body);
    const result = await this.registerUseCase.execute(dto);
    res.status(201).json(result);
  };

  login = async (req: Request, res: Response) => {
    const dto = LoginSchema.parse(req.body);
    const result = await this.loginUseCase.execute(dto);
    res.status(200).json(result);
  };
}
