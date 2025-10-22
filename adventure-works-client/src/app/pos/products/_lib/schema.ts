import * as z from "zod/v4";

export const addProductSchema = z.object({
  name: z.string().min(1, "El nombre del producto es requerido"),
  sku: z.string().min(1, "El SKU es requerido"),
  active: z.boolean().default(true).optional(),
  category: z.string().min(1, "La categoría es requerida"),
  supplier: z.string().min(1, "El proveedor es requerido"),
  stock: z
    .number({
      error: "El stock debe ser un número",
    })
    .min(0, "El stock no puede ser negativo"),
  sellingPrice: z
    .number({
      error: "El precio de venta debe ser un número",
    })
    .min(0, "El precio de venta no puede ser negativo"),
  unitCost: z
    .number({
      error: "El costo unitario debe ser un número",
    })
    .min(0, "El costo unitario no puede ser negativo"),
  image: z
    .instanceof(File)
    .optional()
    .refine(
      (file) => {
        if (!file) return true;
        return file.size <= 4 * 1024 * 1024;
      },
      {
        message: "La imagen no puede superar los 4MB",
      }
    )
    .refine(
      (file) => {
        if (!file) return true;
        return ["image/png", "image/jpeg", "image/webp"].includes(file.type);
      },
      {
        message: "Solo se permiten archivos PNG, JPEG o WEBP",
      }
    ),
});

export type AddProductFormData = z.infer<typeof addProductSchema>;
