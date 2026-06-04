import { PrismaUserRepository } from "../../infra/adapters/PrismaUserRepository";
import { PrismaSedeRepository } from "../../infra/adapters/PrismaSedeRepository";
import { RegisterUseCase } from "../../application/use_cases/auth/RegisterUseCase";
import { LoginUseCase } from "../../application/use_cases/auth/LoginUseCase";
import { GetSedesUseCase } from "../../application/use_cases/sede/GetSedesUseCase";
import { GetSedeByIdUseCase } from "../../application/use_cases/sede/GetSedeByIdUseCase";
import { CreateSedeUseCase } from "../../application/use_cases/sede/CreateSedeUseCase";
import { UpdateSedeUseCase } from "../../application/use_cases/sede/UpdateSedeUseCase";
import { DeleteSedeUseCase } from "../../application/use_cases/sede/DeleteSedeUseCase";
import { AuthController } from "../controllers/AuthController";
import { SedeController } from "../controllers/SedeController";

// ── Repositories ────────────────────────────────────────────────────
const userRepository = new PrismaUserRepository();
const sedeRepository = new PrismaSedeRepository();

// ── Auth ─────────────────────────────────────────────────────────────
const registerUseCase = new RegisterUseCase(userRepository);
const loginUseCase = new LoginUseCase(userRepository);
export const authController = new AuthController(registerUseCase, loginUseCase);

// ── Sedes ─────────────────────────────────────────────────────────────
const getSedesUC = new GetSedesUseCase(sedeRepository);
const getSedeByIdUC = new GetSedeByIdUseCase(sedeRepository);
const createSedeUC = new CreateSedeUseCase(sedeRepository);
const updateSedeUC = new UpdateSedeUseCase(sedeRepository);
const deleteSedeUC = new DeleteSedeUseCase(sedeRepository);

export const sedeController = new SedeController(
  getSedesUC,
  getSedeByIdUC,
  createSedeUC,
  updateSedeUC,
  deleteSedeUC
);
