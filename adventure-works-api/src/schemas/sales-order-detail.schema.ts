import * as z from "zod/v4";

/**
 * Schema para validar la creación de un detalle de orden de venta
 */
export const createSalesOrderDetailSchema = z.object({
  orderId: z
    .string()
    .uuid("ID de la orden debe ser un UUID válido"),
  productId: z
    .string()
    .uuid("ID del producto debe ser un UUID válido"),
  quantity: z
    .number()
    .int("La cantidad debe ser un número entero")
    .positive("La cantidad debe ser mayor a 0"),
  unitPrice: z
    .number()
    .positive("El precio unitario debe ser mayor a 0")
    .multipleOf(0.01, "El precio unitario debe tener máximo 2 decimales"),
  lineTotal: z
    .number()
    .positive("El total de línea debe ser mayor a 0")
    .multipleOf(0.01, "El total de línea debe tener máximo 2 decimales"),
});

/**
 * Schema para validar la actualización de un detalle de orden de venta
 */
export const updateSalesOrderDetailSchema = z.object({
  productId: z
    .string()
    .uuid("ID del producto debe ser un UUID válido")
    .optional(),
  quantity: z
    .number()
    .int("La cantidad debe ser un número entero")
    .positive("La cantidad debe ser mayor a 0")
    .optional(),
  unitPrice: z
    .number()
    .positive("El precio unitario debe ser mayor a 0")
    .multipleOf(0.01, "El precio unitario debe tener máximo 2 decimales")
    .optional(),
  lineTotal: z
    .number()
    .positive("El total de línea debe ser mayor a 0")
    .multipleOf(0.01, "El total de línea debe tener máximo 2 decimales")
    .optional(),
});

/**
 * Schema para validar parámetros de consulta
 */
export const salesOrderDetailQuerySchema = z.object({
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
  orderId: z.string().uuid("ID de la orden debe ser un UUID válido").optional(),
  productId: z.string().uuid("ID del producto debe ser un UUID válido").optional(),
});

/**
 * Schema para validar parámetros de ruta
 */
export const salesOrderDetailParamsSchema = z.object({
  id: z.string().uuid("ID debe ser un UUID válido"),
});

/**
 * Schema para validar la creación de múltiples detalles de orden
 */
export const createMultipleSalesOrderDetailsSchema = z.object({
  orderId: z
    .string()
    .uuid("ID de la orden debe ser un UUID válido"),
  items: z
    .array(z.object({
      productId: z
        .string()
        .uuid("ID del producto debe ser un UUID válido"),
      quantity: z
        .number()
        .int("La cantidad debe ser un número entero")
        .positive("La cantidad debe ser mayor a 0"),
      unitPrice: z
        .number()
        .positive("El precio unitario debe ser mayor a 0")
        .multipleOf(0.01, "El precio unitario debe tener máximo 2 decimales"),
    }))
    .min(1, "Debe incluir al menos un item")
    .max(50, "No puede exceder 50 items por orden"),
});

/**
 * Tipos TypeScript derivados de los schemas
 */
export type CreateSalesOrderDetailInput = z.infer<typeof createSalesOrderDetailSchema>;
export type UpdateSalesOrderDetailInput = z.infer<typeof updateSalesOrderDetailSchema>;
export type SalesOrderDetailQueryParams = z.infer<typeof salesOrderDetailQuerySchema>;
export type SalesOrderDetailParams = z.infer<typeof salesOrderDetailParamsSchema>;
export type CreateMultipleSalesOrderDetailsInput = z.infer<typeof createMultipleSalesOrderDetailsSchema>;
