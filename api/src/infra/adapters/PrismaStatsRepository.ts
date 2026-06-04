import type { IStatsRepository, GlobalStats, SedeStats } from "../../domain/repositories/IStatsRepository";
import { prisma } from "../config/database";

export class PrismaStatsRepository implements IStatsRepository {
  async getStats(): Promise<GlobalStats> {
    // 3 queries paralelas — Promise.all evita hacerlas en cascada
    const [byStatus, sedesConEstudiantes, byProgram] = await Promise.all([
      // Query 1: GROUP BY status → conteo global por estado
      // SQL: SELECT status, COUNT(*) FROM students WHERE deleted_at IS NULL GROUP BY status
      prisma.student.groupBy({
        by: ["status"],
        where: { deletedAt: null },
        _count: { id: true },
      }),

      // Query 2: JOIN sedes + students — obtiene todas las sedes activas
      // con sus estudiantes (filtrados por deletedAt).
      // Prisma hace esto con un LEFT JOIN + WHERE en la subquery de students.
      // Evitamos N+1: NO hacemos una query por sede, sino una sola con el JOIN.
      prisma.sede.findMany({
        where: { deletedAt: null },
        select: {
          id: true,
          name: true,
          city: true,
          students: {
            where: { deletedAt: null },
            select: { status: true },
          },
        },
        orderBy: { name: "asc" },
      }),

      // Query 3: GROUP BY program ORDER BY count DESC LIMIT 5
      // SQL: SELECT program, COUNT(*) as total FROM students
      //      WHERE deleted_at IS NULL AND status = 'ACTIVO'
      //      GROUP BY program ORDER BY total DESC LIMIT 5
      prisma.student.groupBy({
        by: ["program"],
        where: { deletedAt: null, status: "ACTIVO" },
        _count: { id: true },
        orderBy: { _count: { id: "desc" } },
        take: 5,
      }),
    ]);

    // Ensamblar porEstado desde el resultado del groupBy
    const porEstado = { ACTIVO: 0, INACTIVO: 0, RETIRADO: 0 };
    for (const row of byStatus) {
      porEstado[row.status] = row._count.id;
    }

    const totalEstudiantes = porEstado.ACTIVO + porEstado.INACTIVO + porEstado.RETIRADO;

    // Mapear sedes: contar estudiantes por estado directamente en Node.js
    // (los datos ya están en memoria — no hay query adicional)
    const porSede: SedeStats[] = sedesConEstudiantes.map((sede) => {
      const activos = sede.students.filter((s) => s.status === "ACTIVO").length;
      const inactivos = sede.students.filter((s) => s.status === "INACTIVO").length;
      const retirados = sede.students.filter((s) => s.status === "RETIRADO").length;
      return {
        sedeId: sede.id,
        sedeName: sede.name,
        city: sede.city,
        total: sede.students.length,
        activos,
        inactivos,
        retirados,
      };
    });

    const programasTop = byProgram.map((row) => ({
      programa: row.program,
      total: row._count.id,
    }));

    return { totalEstudiantes, porEstado, porSede, programasTop };
  }
}
