import * as z from "zod/v4";

export const customerFormSchema = z
  .object({
    documentType: z
      .enum(["credito-fiscal", "consumidor-final", "factura"]) // aligns with UI
      .or(z.string().min(1, "Selecciona un tipo de documento")),
    fullName: z.string().optional(),
    email: z.string().optional(),
    address: z.string().optional(),
    dui: z.string().optional(),
    phone: z.string().optional(),
    nit: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    // Check if any field (except nit and documentType) has been filled
    const hasAnyValue =
      data.fullName || data.email || data.address || data.dui || data.phone;

    // If any field is filled, all fields (except nit) become required
    if (hasAnyValue) {
      if (!data.fullName || data.fullName.length < 2) {
        ctx.addIssue({
          code: "custom",
          message: "Ingresa un nombre completo válido",
          path: ["fullName"],
        });
      }

      if (!data.email || !z.string().email().safeParse(data.email).success) {
        ctx.addIssue({
          code: "custom",
          message: "Ingresa un correo electrónico válido",
          path: ["email"],
        });
      }

      if (!data.address || data.address.length < 5) {
        ctx.addIssue({
          code: "custom",
          message: "Ingresa una dirección válida",
          path: ["address"],
        });
      }

      if (!data.dui || data.dui.length < 9 || data.dui.length > 10) {
        ctx.addIssue({
          code: "custom",
          message: "Ingresa un DUI válido",
          path: ["dui"],
        });
      }

      if (!data.phone || data.phone.length < 8) {
        ctx.addIssue({
          code: "custom",
          message: "Ingresa un teléfono válido",
          path: ["phone"],
        });
      }
    }
  });

export type CustomerFormData = z.infer<typeof customerFormSchema>;
