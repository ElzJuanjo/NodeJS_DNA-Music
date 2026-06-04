import { PrismaUserRepository } from "../../infra/adapters/PrismaUserRepository";
import { RegisterUseCase } from "../../application/use_cases/auth/RegisterUseCase";
import { LoginUseCase } from "../../application/use_cases/auth/LoginUseCase";
import { AuthController } from "../controllers/AuthController";

// Wiring: conectamos las piezas. Este es el único lugar donde
// los módulos se conocen entre sí. El resto del código trabaja
// con interfaces y no sabe qué implementación concreta tiene.
const userRepository = new PrismaUserRepository();

const registerUseCase = new RegisterUseCase(userRepository);
const loginUseCase = new LoginUseCase(userRepository);

export const authController = new AuthController(registerUseCase, loginUseCase);
