import * as z from "zod/v4";

export const userLoginSchema = z.object({
  email: z.email("Email must be a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters long."),
});

export type UserLoginInput = z.infer<typeof userLoginSchema>;

export const userLoginResponseSchema = z.object({
  success: z.literal(true),
  message: z.string(),
  data: z.object({
    user: z.object({
      id: z.uuid(),
      email: z.email(),
      name: z.string(),
      role: z.string().nullable(),
    }),
    token: z.string(),
  }),
});

export type UserLoginResponse = z.infer<typeof userLoginResponseSchema>;
