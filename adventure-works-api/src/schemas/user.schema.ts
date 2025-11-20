import * as z from "zod/v4";

/**
 * Schema para validar el login de usuario
 */
export const userLoginSchema = z.object({
  email: z.email("Email debe ser una dirección de email válida"),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres"),
});

/**
 * Schema para validar la creación de un usuario
 */
export const createUserSchema = z.object({
  email: z
    .email("Email debe ser una dirección de email válida"),
  name: z
    .string()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre no puede exceder 255 caracteres")
    .trim(),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .max(128, "La contraseña no puede exceder 128 caracteres"),
  roleId: z
    .string()
    .uuid("ID del rol debe ser un UUID válido")
    .optional()
    .nullable(),
});

/**
 * Schema para validar la actualización de un usuario
 */
export const updateUserSchema = z.object({
  email: z
    .email("Email debe ser una dirección de email válida")
    .optional(),
  name: z
    .string()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre no puede exceder 255 caracteres")
    .trim()
    .optional(),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .max(128, "La contraseña no puede exceder 128 caracteres")
    .optional(),
  roleId: z
    .string()
    .uuid("ID del rol debe ser un UUID válido")
    .optional()
    .nullable(),
});

/**
 * Schema para validar parámetros de consulta
 */
export const userQuerySchema = z.object({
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
  roleId: z.string().uuid("ID del rol debe ser un UUID válido").optional(),
});

/**
 * Schema para validar parámetros de ruta
 */
export const userParamsSchema = z.object({
  id: z.string().uuid("ID debe ser un UUID válido"),
});

/**
 * Schema para validar cambio de contraseña
 */
export const changePasswordSchema = z.object({
  currentPassword: z
    .string()
    .min(1, "La contraseña actual es requerida"),
  newPassword: z
    .string()
    .min(8, "La nueva contraseña debe tener al menos 8 caracteres")
    .max(128, "La nueva contraseña no puede exceder 128 caracteres"),
});

/**
 * Schema para la respuesta de login
 */
export const userLoginResponseSchema = z.object({
  success: z.literal(true),
  message: z.string(),
  data: z.object({
    user: z.object({
      id: z.string().uuid(),
      email: z.string().email(),
      name: z.string(),
      role: z.string().nullable(),
    }),
    token: z.string(),
  }),
});

/**
 * Tipos TypeScript derivados de los schemas
 */
export type UserLoginInput = z.infer<typeof userLoginSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type UserQueryParams = z.infer<typeof userQuerySchema>;
export type UserParams = z.infer<typeof userParamsSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type UserLoginResponse = z.infer<typeof userLoginResponseSchema>;
