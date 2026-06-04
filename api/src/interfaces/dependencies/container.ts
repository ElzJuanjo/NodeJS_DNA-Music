import { PrismaUserRepository } from "../../infra/adapters/PrismaUserRepository";
import { PrismaSedeRepository } from "../../infra/adapters/PrismaSedeRepository";
import { PrismaStudentRepository } from "../../infra/adapters/PrismaStudentRepository";
import { RegisterUseCase } from "../../application/use_cases/auth/RegisterUseCase";
import { LoginUseCase } from "../../application/use_cases/auth/LoginUseCase";
import { GetSedesUseCase } from "../../application/use_cases/sede/GetSedesUseCase";
import { GetSedeByIdUseCase } from "../../application/use_cases/sede/GetSedeByIdUseCase";
import { CreateSedeUseCase } from "../../application/use_cases/sede/CreateSedeUseCase";
import { UpdateSedeUseCase } from "../../application/use_cases/sede/UpdateSedeUseCase";
import { DeleteSedeUseCase } from "../../application/use_cases/sede/DeleteSedeUseCase";
import { GetStudentsUseCase } from "../../application/use_cases/student/GetStudentsUseCase";
import { GetStudentByIdUseCase } from "../../application/use_cases/student/GetStudentByIdUseCase";
import { CreateStudentUseCase } from "../../application/use_cases/student/CreateStudentUseCase";
import { UpdateStudentUseCase } from "../../application/use_cases/student/UpdateStudentUseCase";
import { DeleteStudentUseCase } from "../../application/use_cases/student/DeleteStudentUseCase";
import { AuthController } from "../controllers/AuthController";
import { SedeController } from "../controllers/SedeController";
import { StudentController } from "../controllers/StudentController";
import { PrismaStatsRepository } from "../../infra/adapters/PrismaStatsRepository";
import { GetStatsUseCase } from "../../application/use_cases/stats/GetStatsUseCase";
import { StatsController } from "../controllers/StatsController";

// ── Repositories ────────────────────────────────────────────────────
const userRepository = new PrismaUserRepository();
const sedeRepository = new PrismaSedeRepository();
const studentRepository = new PrismaStudentRepository();
const statsRepository = new PrismaStatsRepository();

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

// ── Estudiantes ────────────────────────────────────────────────────────
const getStudentsUC = new GetStudentsUseCase(studentRepository);
const getStudentByIdUC = new GetStudentByIdUseCase(studentRepository);
const createStudentUC = new CreateStudentUseCase(studentRepository);
const updateStudentUC = new UpdateStudentUseCase(studentRepository);
const deleteStudentUC = new DeleteStudentUseCase(studentRepository);

export const studentController = new StudentController(
  getStudentsUC,
  getStudentByIdUC,
  createStudentUC,
  updateStudentUC,
  deleteStudentUC
);

// ── Stats ──────────────────────────────────────────────────────────────
const getStatsUC = new GetStatsUseCase(statsRepository);
export const statsController = new StatsController(getStatsUC);
