import * as z from "zod/v4";

/**
 * Schema para validar el producto en la lista de productos
 */
export const saleProductSchema = z.object({
  productId: z
    .string()
    .uuid("El ID del producto debe ser un UUID válido"),
  quantity: z
    .number()
    .int("La cantidad debe ser un número entero")
    .positive("La cantidad debe ser mayor a 0"),
  unitPrice: z
    .number()
    .positive("El precio unitario debe ser mayor a 0")
    .multipleOf(0.01, "El precio unitario debe tener máximo 2 decimales"),
});

/**
 * Schema para validar la creación de una nueva venta
 */
export const newSaleSchema = z.object({
  // Campos del DTE
  customer: z
    .string()
    .optional()
    .nullable(),
  customerEmail: z
    .string()
    .email("El email del cliente debe ser válido")
    .optional()
    .nullable(),
  customerAddress: z
    .string()
    .optional()
    .nullable(),
  customerDui: z
    .string()
    .max(20, "El DUI no puede exceder 20 caracteres")
    .optional()
    .nullable(),
  customerPhone: z
    .string()
    .max(20, "El teléfono no puede exceder 20 caracteres")
    .optional()
    .nullable(),
  customerNit: z
    .string()
    .max(20, "El NIT no puede exceder 20 caracteres")
    .optional()
    .nullable(),
  payMethod: z
    .enum(["CREDIT_CARD", "TRANSFER", "CASH"], {
      message: "El método de pago debe ser: CREDIT_CARD, TRANSFER o CASH",
    }),
  docType: z
    .enum(["BILL", "TAX_CREDIT"], {
      message: "El tipo de documento debe ser: BILL o TAX_CREDIT",
    }),
  
  // Monto total y productos
  totalAmount: z
    .number()
    .positive("El monto total debe ser mayor a 0")
    .multipleOf(0.01, "El monto total debe tener máximo 2 decimales"),
  products: z
    .array(saleProductSchema)
    .min(1, "Debe incluir al menos un producto"),
});

/**
 * Tipos TypeScript derivados de los schemas
 */
export type SaleProductInput = z.infer<typeof saleProductSchema>;
export type NewSaleInput = z.infer<typeof newSaleSchema>;

