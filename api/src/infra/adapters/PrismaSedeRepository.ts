import type { ISedeRepository, CreateSedeData, UpdateSedeData } from "../../domain/repositories/ISedeRepository";
import type { Sede } from "../../domain/entities/Sede";
import { prisma } from "../config/database";

export class PrismaSedeRepository implements ISedeRepository {
  // Excluimos registros con soft delete — el cliente solo ve sedes vigentes
  async findAll(): Promise<Sede[]> {
    return prisma.sede.findMany({
      where: { deletedAt: null },
      orderBy: { name: "asc" },
    });
  }

  async findById(id: string): Promise<Sede | null> {
    return prisma.sede.findFirst({ where: { id, deletedAt: null } });
  }

  async create(data: CreateSedeData): Promise<Sede> {
    return prisma.sede.create({ data });
  }

  async update(id: string, data: UpdateSedeData): Promise<Sede> {
    return prisma.sede.update({ where: { id }, data });
  }

  async softDelete(id: string): Promise<void> {
    // Soft delete: marcamos deletedAt con la fecha actual.
    // El registro persiste en la DB pero las queries lo ignoran.
    await prisma.sede.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async hasActiveStudents(sedeId: string): Promise<boolean> {
    // count() hace SELECT COUNT(*) en la DB — no trae filas a Node.js.
    // Para sedes con miles de estudiantes, la diferencia de rendimiento es enorme.
    const count = await prisma.student.count({
      where: {
        sedeId,
        status: "ACTIVO",
        deletedAt: null,
      },
    });
    return count > 0;
  }
}
