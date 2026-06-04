import type {
  IStudentRepository,
  CreateStudentData,
  UpdateStudentData,
} from "../../domain/repositories/IStudentRepository";
import type { Student } from "../../domain/entities/Student";
import { prisma } from "../config/database";

export class PrismaStudentRepository implements IStudentRepository {
  async findAll(sedeId?: string): Promise<Student[]> {
    return prisma.student.findMany({
      where: {
        deletedAt: null,
        ...(sedeId ? { sedeId } : {}),
      },
      orderBy: { fullName: "asc" },
    });
  }

  async findById(id: string): Promise<Student | null> {
    return prisma.student.findFirst({ where: { id, deletedAt: null } });
  }

  async create(data: CreateStudentData): Promise<Student> {
    return prisma.student.create({ data });
  }

  async update(id: string, data: UpdateStudentData): Promise<Student> {
    return prisma.student.update({ where: { id }, data });
  }

  async softDelete(id: string): Promise<void> {
    await prisma.student.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async emailExists(email: string, excludeId?: string): Promise<boolean> {
    const count = await prisma.student.count({
      where: {
        email,
        deletedAt: null,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
    return count > 0;
  }

  async documentIdExists(documentId: string, excludeId?: string): Promise<boolean> {
    const count = await prisma.student.count({
      where: {
        documentId,
        deletedAt: null,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
    return count > 0;
  }
}
