import { z } from "zod";

export const CreateSedeSchema = z.object({
  name: z.string().min(2).max(100),
  city: z.string().min(2).max(100),
  address: z.string().min(5).max(200),
  isActive: z.boolean().optional().default(true),
});

export const UpdateSedeSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  city: z.string().min(2).max(100).optional(),
  address: z.string().min(5).max(200).optional(),
  isActive: z.boolean().optional(),
});

export type CreateSedeDTO = z.infer<typeof CreateSedeSchema>;
export type UpdateSedeDTO = z.infer<typeof UpdateSedeSchema>;
