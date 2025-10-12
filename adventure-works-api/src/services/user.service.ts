import { eq } from "drizzle-orm";

import type { User } from "../db/schema.ts";
import type { UserLoginInput } from "../schemas/user.schema.ts";

import { db } from "../db/connection.ts";
import { users } from "../db/schema.ts";

export class AuthenticationError extends Error {
  status: number;

  constructor(message: string, status = 401) {
    super(message);
    this.name = "AuthenticationError";
    this.status = status;
  }
}

type LoginResult = {
  user: Pick<User, "id" | "email" | "name"> & {
    role: string | null;
  };
  token: string;
};

export async function loginUser(credentials: UserLoginInput): Promise<LoginResult> {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, credentials.email))
    .limit(1);

  if (!user) {
    throw new AuthenticationError("Invalid credentials.");
  }

  // TODO: replace with real password verification logic.
  const isPasswordValid = credentials.password === "password123";

  if (!isPasswordValid) {
    throw new AuthenticationError("Invalid credentials.");
  }

  // TODO: replace with real JWT/Session token generation logic.
  const token = `mock-token-${user.id}`;

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.roleId ?? null,
    },
    token,
  };
}
