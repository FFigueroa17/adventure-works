import * as z from "zod/v4";

/**
 * Schema para validar la creación de una orden de venta
 */
export const createSalesOrderHeaderSchema = z.object({
  orderNumber: z
    .string()
    .min(1, "El número de orden es requerido")
    .max(40, "El número de orden no puede exceder 40 caracteres")
    .trim(),
  customerId: z
    .string()
    .uuid("ID del cliente debe ser un UUID válido"),
  status: z
    .enum(["NEW", "PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"], {
      message: "Estado debe ser: NEW, PENDING, CONFIRMED, SHIPPED, DELIVERED, o CANCELLED",
    })
    .default("NEW"),
  totalAmount: z
    .number()
    .positive("El monto total debe ser mayor a 0")
    .multipleOf(0.01, "El monto total debe tener máximo 2 decimales"),
});

/**
 * Schema para validar la actualización de una orden de venta
 */
export const updateSalesOrderHeaderSchema = z.object({
  orderNumber: z
    .string()
    .min(1, "El número de orden es requerido")
    .max(40, "El número de orden no puede exceder 40 caracteres")
    .trim()
    .optional(),
  customerId: z
    .string()
    .uuid("ID del cliente debe ser un UUID válido")
    .optional(),
  status: z
    .enum(["NEW", "PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"], {
      message: "Estado debe ser: NEW, PENDING, CONFIRMED, SHIPPED, DELIVERED, o CANCELLED",
    })
    .optional(),
  totalAmount: z
    .number()
    .positive("El monto total debe ser mayor a 0")
    .multipleOf(0.01, "El monto total debe tener máximo 2 decimales")
    .optional(),
});

/**
 * Schema para validar parámetros de consulta
 */
export const salesOrderHeaderQuerySchema = z.object({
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
  status: z
    .enum(["NEW", "PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"])
    .optional(),
  customerId: z.string().uuid("ID del cliente debe ser un UUID válido").optional(),
  startDate: z.string().datetime("Fecha de inicio debe ser una fecha válida").optional(),
  endDate: z.string().datetime("Fecha de fin debe ser una fecha válida").optional(),
});

/**
 * Schema para validar parámetros de ruta
 */
export const salesOrderHeaderParamsSchema = z.object({
  id: z.string().uuid("ID debe ser un UUID válido"),
});

/**
 * Schema para validar cambio de estado
 */
export const changeStatusSchema = z.object({
  status: z
    .enum(["NEW", "PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"], {
      message: "Estado debe ser: NEW, PENDING, CONFIRMED, SHIPPED, DELIVERED, o CANCELLED",
    }),
});

/**
 * Tipos TypeScript derivados de los schemas
 */
export type CreateSalesOrderHeaderInput = z.infer<typeof createSalesOrderHeaderSchema>;
export type UpdateSalesOrderHeaderInput = z.infer<typeof updateSalesOrderHeaderSchema>;
export type SalesOrderHeaderQueryParams = z.infer<typeof salesOrderHeaderQuerySchema>;
export type SalesOrderHeaderParams = z.infer<typeof salesOrderHeaderParamsSchema>;
export type ChangeStatusInput = z.infer<typeof changeStatusSchema>;
