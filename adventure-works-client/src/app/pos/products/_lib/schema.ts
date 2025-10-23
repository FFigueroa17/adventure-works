import * as z from "zod/v4";

// Generic pagination schema - updated to match actual API response
export const paginationSchema = z.object({
  total: z.number(),
  totalPages: z.number().nullable(),
  hasNext: z.boolean(),
  hasPrev: z.boolean(),
});

// Product schema matching API response
export const productSchema = z.object({
  id: z.uuid(),
  sku: z.string(),
  name: z.string(),
  description: z.string(),
  price: z.coerce.number(),
  image: z.string(),
  provider: z.string(),
  category: z.string(),
  isActive: z.boolean(),
  quantity: z.number(),
  location: z.string(),
});

// Generic API response wrapper
export function createApiResponseSchema<T extends z.ZodType>(dataSchema: T) {
  return z.object({
    success: z.boolean(),
    message: z.string(),
    data: dataSchema,
    pagination: paginationSchema.optional(),
  });
}

// Specific schema for products with inventory
export const productsWithInventoryResponseSchema = createApiResponseSchema(
  z.array(productSchema)
);

// Form schema for adding/editing products
export const addProductSchema = z.object({
  name: z.string().min(1, "El nombre es requerido"),
  sku: z.string().min(1, "El SKU es requerido"),
  active: z.boolean(),
  category: z.string().min(1, "La categoría es requerida"),
  supplier: z.string().min(1, "El proveedor es requerido"),
  stock: z.number().min(0, "El stock debe ser mayor o igual a 0"),
  sellingPrice: z
    .number()
    .min(0, "El precio de venta debe ser mayor o igual a 0"),
  unitCost: z.number().min(0, "El costo unitario debe ser mayor o igual a 0"),
  image: z.any().optional(),
});

export type AddProductFormData = z.infer<typeof addProductSchema>;

// Export inferred types
export type Product = z.infer<typeof productSchema>;
export type Pagination = z.infer<typeof paginationSchema>;
export type ProductsWithInventoryResponse = z.infer<
  typeof productsWithInventoryResponseSchema
>;
