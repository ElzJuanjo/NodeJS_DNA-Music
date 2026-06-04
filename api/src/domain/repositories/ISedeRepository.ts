import type { Sede } from "../entities/Sede";

export interface CreateSedeData {
  name: string;
  city: string;
  address: string;
  isActive?: boolean;
}

export interface UpdateSedeData {
  name?: string;
  city?: string;
  address?: string;
  isActive?: boolean;
}

export interface ISedeRepository {
  findAll(): Promise<Sede[]>;
  findById(id: string): Promise<Sede | null>;
  create(data: CreateSedeData): Promise<Sede>;
  update(id: string, data: UpdateSedeData): Promise<Sede>;
  softDelete(id: string): Promise<void>;
  hasActiveStudents(id: string): Promise<boolean>;
}
