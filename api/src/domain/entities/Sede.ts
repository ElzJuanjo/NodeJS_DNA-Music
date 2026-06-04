export interface Sede {
  id: string;
  name: string;
  city: string;
  address: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}
