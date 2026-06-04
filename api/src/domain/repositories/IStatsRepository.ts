export interface SedeStats {
  sedeId: string;
  sedeName: string;
  city: string;
  total: number;
  activos: number;
  inactivos: number;
  retirados: number;
}

export interface GlobalStats {
  totalEstudiantes: number;
  porEstado: {
    ACTIVO: number;
    INACTIVO: number;
    RETIRADO: number;
  };
  porSede: SedeStats[];
  programasTop: { programa: string; total: number }[];
}

export interface IStatsRepository {
  getStats(): Promise<GlobalStats>;
}
