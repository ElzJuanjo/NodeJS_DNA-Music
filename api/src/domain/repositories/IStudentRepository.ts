import type { Student, StudentStatus } from "../entities/Student";

export interface CreateStudentData {
  fullName: string;
  email: string;
  phone: string;
  documentId: string;
  sedeId: string;
  program: string;
  status?: StudentStatus;
}

export interface UpdateStudentData {
  fullName?: string;
  email?: string;
  phone?: string;
  documentId?: string;
  program?: string;
  status?: StudentStatus;
}

export interface IStudentRepository {
  findAll(sedeId?: string): Promise<Student[]>;
  findById(id: string): Promise<Student | null>;
  create(data: CreateStudentData): Promise<Student>;
  update(id: string, data: UpdateStudentData): Promise<Student>;
  softDelete(id: string): Promise<void>;
  emailExists(email: string, excludeId?: string): Promise<boolean>;
  documentIdExists(documentId: string, excludeId?: string): Promise<boolean>;
}
