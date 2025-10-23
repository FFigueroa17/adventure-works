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

// Form input schema (what the form receives)
export const addProductFormSchema = z.object({
  sku: z.string().min(1, "El SKU es requerido"),
  name: z.string().min(1, "El nombre es requerido"),
  description: z.string().min(1, "La descripción es requerida"),
  price: z.string().min(1, "El precio es requerido"),
  image: z.string().min(1, "La imagen es requerida"),
  provider: z.string().min(1, "El proveedor es requerido"),
  category: z.string().min(1, "La categoría es requerida"),
  quantity: z.string().min(1, "La cantidad es requerida"),
  location: z.string().min(1, "La ubicación es requerida"),
});

// Form validation schema (what gets validated and transformed)
export const addProductSchema = z.object({
  sku: z.string().min(1, "El SKU es requerido"),
  name: z.string().min(1, "El nombre es requerido"),
  description: z.string().min(1, "La descripción es requerida"),
  price: z
    .string()
    .transform((val) => parseFloat(val))
    .pipe(z.number().min(0, "El precio debe ser mayor o igual a 0")),
  image: z
    .string()
    .url("Debe ser una URL válida")
    .min(1, "La imagen es requerida"),
  provider: z.string().min(1, "El proveedor es requerido"),
  category: z.string().min(1, "La categoría es requerida"),
  quantity: z
    .string()
    .transform((val) => parseInt(val, 10))
    .pipe(z.number().min(0, "La cantidad debe ser mayor o igual a 0")),
  location: z.string().min(1, "La ubicación es requerida"),
});

export type AddProductFormData = z.infer<typeof addProductFormSchema>;
export type AddProductData = z.infer<typeof addProductSchema>;

// Export inferred types
export type Product = z.infer<typeof productSchema>;
export type Pagination = z.infer<typeof paginationSchema>;
export type ProductsWithInventoryResponse = z.infer<
  typeof productsWithInventoryResponseSchema
>;
