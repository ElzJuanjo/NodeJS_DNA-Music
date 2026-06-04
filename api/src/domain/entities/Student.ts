export type StudentStatus = "ACTIVO" | "INACTIVO" | "RETIRADO";

export interface Student {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  documentId: string;
  sedeId: string;
  program: string;
  status: StudentStatus;
  enrollmentDate: Date;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}
