import { z } from "zod";

export const cartFormSchema = z.object({
  paymentMethod: z.enum(["credit", "cash", "transfer"] as const),
  discountPercentage: z
    .number()
    .min(0, "El descuento no puede ser negativo")
    .max(100, "El descuento no puede ser mayor al 100%"),
  cashReceived: z.number().min(0, "El efectivo recibido no puede ser negativo"),
});

export type CartFormData = z.infer<typeof cartFormSchema>;
