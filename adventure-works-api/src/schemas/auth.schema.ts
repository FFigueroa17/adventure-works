import * as z from "zod/v4";

/**
 * Schema para validar el login de usuario
 */
export const loginSchema = z.object({
  email: z
    .string()
    .email("Email debe ser una dirección de email válida")
    .min(1, "El email es requerido"),
  password: z
    .string()
    .min(1, "La contraseña es requerida")
    .min(8, "La contraseña debe tener al menos 8 caracteres"),
});

/**
 * Schema para validar el registro de usuario
 */
export const registerSchema = z.object({
  email: z
    .string()
    .email("Email debe ser una dirección de email válida")
    .min(1, "El email es requerido"),
  name: z
    .string()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre no puede exceder 255 caracteres")
    .trim(),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .max(128, "La contraseña no puede exceder 128 caracteres")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "La contraseña debe contener al menos una letra minúscula, una mayúscula y un número",
    ),
  roleId: z
    .string()
    .uuid("ID del rol debe ser un UUID válido")
    .optional()
    .nullable(),
});

/**
 * Schema para la respuesta de autenticación
 */
export const authResponseSchema = z.object({
  success: z.literal(true),
  message: z.string(),
  data: z.object({
    user: z.object({
      id: z.string().uuid(),
      email: z.string().email(),
      name: z.string(),
      role: z.object({
        id: z.string().uuid(),
        name: z.string(),
      }).nullable(),
    }),
    token: z.string(),
  }),
});

/**
 * Schema para la respuesta de whoami
 */
export const whoamiResponseSchema = z.object({
  success: z.literal(true),
  message: z.string(),
  data: z.object({
    user: z.object({
      id: z.string().uuid(),
      email: z.string().email(),
      name: z.string(),
      role: z.object({
        id: z.string().uuid(),
        name: z.string(),
      }).nullable(),
    }),
  }),
});

/**
 * Schema para validar el token JWT en headers
 */
export const tokenHeaderSchema = z.object({
  authorization: z
    .string()
    .min(1, "Token de autorización requerido")
    .regex(/^Bearer\s+.+/, "Formato de token inválido. Debe ser 'Bearer <token>'"),
});

/**
 * Tipos TypeScript derivados de los schemas
 */
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type AuthResponse = z.infer<typeof authResponseSchema>;
export type WhoamiResponse = z.infer<typeof whoamiResponseSchema>;
export type TokenHeader = z.infer<typeof tokenHeaderSchema>;
