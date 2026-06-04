export type UserRole = "ADMIN" | "OPERADOR";

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  sedeId: string | null;
  createdAt: Date;
  updatedAt: Date;
}
