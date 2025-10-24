import * as z from "zod/v4";
import { createApiResponseSchema } from "../../products/_lib/schema";

// User schema matching API response
export const userSchema = z.object({
  id: z.uuid(),
  email: z.string().email(),
  name: z.string(),
  roleId: z.uuid().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

// Specific schema for users response
export const usersResponseSchema = createApiResponseSchema(z.array(userSchema));

// Export inferred types
export type User = z.infer<typeof userSchema>;
export type UsersResponse = z.infer<typeof usersResponseSchema>;
