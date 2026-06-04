import { z } from "zod";

export const CreateStudentSchema = z.object({
  fullName: z.string().min(2).max(200),
  email: z.string().email(),
  phone: z.string().min(7).max(20),
  documentId: z.string().min(5).max(30),
  sedeId: z.string().cuid(),
  program: z.string().min(2).max(200),
  status: z.enum(["ACTIVO", "INACTIVO", "RETIRADO"]).optional().default("ACTIVO"),
});

// sedeId no se permite en update: los estudiantes no se transfieren entre sedes
export const UpdateStudentSchema = z.object({
  fullName: z.string().min(2).max(200).optional(),
  email: z.string().email().optional(),
  phone: z.string().min(7).max(20).optional(),
  documentId: z.string().min(5).max(30).optional(),
  program: z.string().min(2).max(200).optional(),
  status: z.enum(["ACTIVO", "INACTIVO", "RETIRADO"]).optional(),
});

export type CreateStudentDTO = z.infer<typeof CreateStudentSchema>;
export type UpdateStudentDTO = z.infer<typeof UpdateStudentSchema>;
