import type { User, UserRole } from "../entities/User";

export interface CreateUserData {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  sedeId: string | null;
}

export interface IUserRepository {
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  create(data: CreateUserData): Promise<User>;
  emailExists(email: string): Promise<boolean>;
}
