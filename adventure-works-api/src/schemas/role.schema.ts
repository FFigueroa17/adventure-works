import * as z from "zod/v4";

/**
 * Schema para validar la creación de un rol
 */
export const createRoleSchema = z.object({
  name: z
    .string()
    .min(1, "El nombre del rol es requerido")
    .max(64, "El nombre del rol no puede exceder 64 caracteres")
    .trim(),
});

/**
 * Schema para validar la actualización de un rol
 */
export const updateRoleSchema = z.object({
  name: z
    .string()
    .min(1, "El nombre del rol es requerido")
    .max(64, "El nombre del rol no puede exceder 64 caracteres")
    .trim()
    .optional(),
});

/**
 * Schema para validar parámetros de consulta
 */
export const roleQuerySchema = z.object({
  page: z
    .string()
    .optional()
    .transform(val => (val ? Number.parseInt(val, 10) : 1))
    .refine(val => val > 0, "La página debe ser mayor a 0"),
  limit: z
    .string()
    .optional()
    .transform(val => (val ? Number.parseInt(val, 10) : 10))
    .refine(val => val > 0 && val <= 100, "El límite debe estar entre 1 y 100"),
  search: z.string().optional(),
});

/**
 * Schema para validar parámetros de ruta
 */
export const roleParamsSchema = z.object({
  id: z.string().uuid("ID debe ser un UUID válido"),
});

/**
 * Tipos TypeScript derivados de los schemas
 */
export type CreateRoleInput = z.infer<typeof createRoleSchema>;
export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;
export type RoleQueryParams = z.infer<typeof roleQuerySchema>;
export type RoleParams = z.infer<typeof roleParamsSchema>;
