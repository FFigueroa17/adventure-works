import * as z from "zod/v4";

/**
 * Schema para validar la creación de un producto
 */
export const createProductSchema = z.object({
  sku: z
    .string()
    .min(1, "El SKU es requerido")
    .max(64, "El SKU no puede exceder 64 caracteres")
    .trim(),
  name: z
    .string()
    .min(1, "El nombre del producto es requerido")
    .max(255, "El nombre no puede exceder 255 caracteres")
    .trim(),
  description: z
    .string()
    .optional()
    .nullable(),
  price: z
    .number()
    .positive("El precio debe ser mayor a 0")
    .multipleOf(0.01, "El precio debe tener máximo 2 decimales"),
  image: z
    .string()
    .min(1, "La imagen es requerida")
    .trim(),
  provider: z
    .string()
    .min(1, "El proveedor es requerido")
    .trim(),
  category: z
    .string()
    .min(1, "La categoría es requerida")
    .trim(),
  isActive: z
    .boolean()
    .default(true),
});

/**
 * Schema para validar la actualización de un producto
 */
export const updateProductSchema = z.object({
  sku: z
    .string()
    .min(1, "El SKU es requerido")
    .max(64, "El SKU no puede exceder 64 caracteres")
    .trim()
    .optional(),
  name: z
    .string()
    .min(1, "El nombre del producto es requerido")
    .max(255, "El nombre no puede exceder 255 caracteres")
    .trim()
    .optional(),
  description: z
    .string()
    .optional()
    .nullable(),
  price: z
    .number()
    .positive("El precio debe ser mayor a 0")
    .multipleOf(0.01, "El precio debe tener máximo 2 decimales")
    .optional(),
  image: z
    .string()
    .min(1, "La imagen no puede estar vacía")
    .trim()
    .optional(),
  provider: z
    .string()
    .min(1, "El proveedor no puede estar vacío")
    .trim()
    .optional(),
  category: z
    .string()
    .min(1, "La categoría no puede estar vacía")
    .trim()
    .optional(),
  isActive: z
    .boolean()
    .optional(),
});

/**
 * Schema para validar parámetros de consulta
 */
export const productQuerySchema = z.object({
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
  isActive: z
    .string()
    .optional()
    .transform(val => val === "true" ? true : val === "false" ? false : undefined),
});

/**
 * Schema para validar parámetros de ruta
 */
export const productParamsSchema = z.object({
  id: z.string().uuid("ID debe ser un UUID válido"),
});

/**
 * Tipos TypeScript derivados de los schemas
 */
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ProductQueryParams = z.infer<typeof productQuerySchema>;
export type ProductParams = z.infer<typeof productParamsSchema>;
