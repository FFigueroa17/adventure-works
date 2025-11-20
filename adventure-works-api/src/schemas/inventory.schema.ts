import * as z from "zod/v4";

/**
 * Schema para validar la creación de un registro de inventario
 */
export const createInventorySchema = z.object({
  productId: z
    .string()
    .uuid("ID del producto debe ser un UUID válido"),
  quantity: z
    .number()
    .int("La cantidad debe ser un número entero")
    .min(0, "La cantidad no puede ser negativa"),
  location: z
    .string()
    .optional()
    .nullable(),
});

/**
 * Schema para validar la actualización de un registro de inventario
 */
export const updateInventorySchema = z.object({
  quantity: z
    .number()
    .int("La cantidad debe ser un número entero")
    .min(0, "La cantidad no puede ser negativa")
    .optional(),
  location: z
    .string()
    .optional()
    .nullable(),
});

/**
 * Schema para validar parámetros de consulta
 */
export const inventoryQuerySchema = z.object({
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
  productId: z.string().uuid("ID del producto debe ser un UUID válido").optional(),
});

/**
 * Schema para validar parámetros de ruta
 */
export const inventoryParamsSchema = z.object({
  id: z.string().uuid("ID debe ser un UUID válido"),
});

/**
 * Schema para validar operaciones de stock
 */
export const stockOperationSchema = z.object({
  quantity: z
    .number()
    .int("La cantidad debe ser un número entero")
    .refine(val => val !== 0, "La cantidad no puede ser 0"),
  operation: z
    .enum(["add", "subtract"], {
      message: "La operación debe ser 'add' o 'subtract'",
    }),
});

/**
 * Schema para validar la creación de producto con inventario
 */
export const createProductWithInventorySchema = z.object({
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
  quantity: z
    .number()
    .int("La cantidad debe ser un número entero")
    .min(0, "La cantidad no puede ser negativa"),
  location: z
    .string()
    .optional()
    .nullable(),
});

/**
 * Tipos TypeScript derivados de los schemas
 */
export type CreateInventoryInput = z.infer<typeof createInventorySchema>;
export type UpdateInventoryInput = z.infer<typeof updateInventorySchema>;
export type InventoryQueryParams = z.infer<typeof inventoryQuerySchema>;
export type InventoryParams = z.infer<typeof inventoryParamsSchema>;
export type StockOperationInput = z.infer<typeof stockOperationSchema>;
export type CreateProductWithInventoryInput = z.infer<typeof createProductWithInventorySchema>;
