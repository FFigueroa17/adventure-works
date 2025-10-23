import * as z from "zod/v4";

/**
 * Schema para validar la creación de un DTE
 */
export const createDteSchema = z.object({
  customer: z
    .string()
    .min(1, "El nombre del cliente es requerido")
    .trim()
    .optional()
    .nullable(),
  customerEmail: z
    .string()
    .email("El email del cliente debe ser válido")
    .trim()
    .optional()
    .nullable(),
  customerAddress: z
    .string()
    .trim()
    .optional()
    .nullable(),
  customerDui: z
    .string()
    .regex(/^\d{8}-\d$/, "El DUI debe tener el formato válido (########-#)")
    .trim()
    .optional()
    .nullable(),
  customerPhone: z
    .string()
    .regex(/^\d{4}-\d{4}$/, "El teléfono debe tener el formato válido (####-####)")
    .trim()
    .optional()
    .nullable(),
  customerNit: z
    .string()
    .regex(/^\d{4}-\d{6}-\d{3}-\d$/, "El NIT debe tener el formato válido (####-######-###-#)")
    .trim()
    .optional()
    .nullable(),
  payMethod: z
    .enum(["CREDIT_CARD", "TRANSFER", "CASH"], {
      message: "El método de pago debe ser: CREDIT_CARD, TRANSFER, o CASH",
    }),
  docType: z
    .enum(["BILL", "TAX_CREDIT"], {
      message: "El tipo de documento debe ser: BILL o TAX_CREDIT",
    }),
  numControl: z
    .string()
    .min(1, "El número de control es requerido")
    .trim(),
  seal: z
    .string()
    .min(1, "El sello es requerido")
    .trim(),
  salesOrderId: z
    .string()
    .uuid("El ID de la orden de venta debe ser un UUID válido"),
});

/**
 * Schema para validar la actualización de un DTE
 */
export const updateDteSchema = z.object({
  customer: z
    .string()
    .min(1, "El nombre del cliente es requerido")
    .trim()
    .optional()
    .nullable(),
  customerEmail: z
    .string()
    .email("El email del cliente debe ser válido")
    .trim()
    .optional()
    .nullable(),
  customerAddress: z
    .string()
    .trim()
    .optional()
    .nullable(),
  customerDui: z
    .string()
    .regex(/^\d{8}-\d$/, "El DUI debe tener el formato válido (########-#)")
    .trim()
    .optional()
    .nullable(),
  customerPhone: z
    .string()
    .regex(/^\d{4}-\d{4}$/, "El teléfono debe tener el formato válido (####-####)")
    .trim()
    .optional()
    .nullable(),
  customerNit: z
    .string()
    .regex(/^\d{4}-\d{6}-\d{3}-\d$/, "El NIT debe tener el formato válido (####-######-###-#)")
    .trim()
    .optional()
    .nullable(),
  payMethod: z
    .enum(["CREDIT_CARD", "TRANSFER", "CASH"], {
      message: "El método de pago debe ser: CREDIT_CARD, TRANSFER, o CASH",
    })
    .optional(),
  docType: z
    .enum(["BILL", "TAX_CREDIT"], {
      message: "El tipo de documento debe ser: BILL o TAX_CREDIT",
    })
    .optional(),
  numControl: z
    .string()
    .min(1, "El número de control es requerido")
    .trim()
    .optional(),
  seal: z
    .string()
    .min(1, "El sello es requerido")
    .trim()
    .optional(),
  salesOrderId: z
    .string()
    .uuid("El ID de la orden de venta debe ser un UUID válido")
    .optional(),
});

/**
 * Schema para validar parámetros de consulta
 */
export const dteQuerySchema = z.object({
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
  docType: z
    .enum(["BILL", "TAX_CREDIT"])
    .optional(),
  payMethod: z
    .enum(["CREDIT_CARD", "TRANSFER", "CASH"])
    .optional(),
  salesOrderId: z.string().uuid("ID de orden de venta debe ser un UUID válido").optional(),
  startDate: z.string().datetime("Fecha de inicio debe ser una fecha válida").optional(),
  endDate: z.string().datetime("Fecha de fin debe ser una fecha válida").optional(),
});

/**
 * Schema para validar parámetros de ruta
 */
export const dteParamsSchema = z.object({
  id: z.string().uuid("ID debe ser un UUID válido"),
});

/**
 * Tipos TypeScript derivados de los schemas
 */
export type CreateDteInput = z.infer<typeof createDteSchema>;
export type UpdateDteInput = z.infer<typeof updateDteSchema>;
export type DteQueryParams = z.infer<typeof dteQuerySchema>;
export type DteParams = z.infer<typeof dteParamsSchema>;
