import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import type { User } from "../db/schema.ts";
import type { LoginInput, RegisterInput } from "../schemas/auth.schema.ts";

import { db } from "../db/connection.ts";
import { roles, users } from "../db/schema.ts";
import { eq } from "drizzle-orm";
import { env } from "../../env.ts";

/**
 * Error personalizado para autenticación
 */
export class AuthError extends Error {
  status: number;

  constructor(message: string, status = 401) {
    super(message);
    this.name = "AuthError";
    this.status = status;
  }
}

/**
 * Configuración JWT
 */
const JWT_SECRET = env.JWT_SECRET;
const JWT_EXPIRES_IN = env.JWT_EXPIRES_IN;

/**
 * Interfaz para el payload del JWT
 */
interface JWTPayload {
  userId: string;
  email: string;
  iat?: number;
  exp?: number;
}

/**
 * Genera un hash de contraseña usando bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
}

/**
 * Verifica una contraseña contra su hash
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash);
}

/**
 * Genera un token JWT para un usuario
 */
export function generateToken(user: Pick<User, "id" | "email">): string {
  const payload: JWTPayload = {
    userId: user.id,
    email: user.email,
  };

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  } as jwt.SignOptions);
}

/**
 * Verifica y decodifica un token JWT
 */
export function verifyToken(token: string): JWTPayload {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch (error) {
    throw new AuthError("Token inválido o expirado", 401);
  }
}

/**
 * Registra un nuevo usuario en el sistema
 */
export async function registerUser(data: RegisterInput): Promise<{
  user: Pick<User, "id" | "email" | "name" | "roleId"> & {
    role: { id: string; name: string } | null;
  };
  token: string;
}> {
  try {
    // Verificar si ya existe un usuario con el mismo email
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.email, data.email))
      .limit(1);

    if (existingUser.length > 0) {
      throw new AuthError("Ya existe un usuario con este email", 409);
    }

    // Si se proporciona un roleId, verificar que el rol existe
    if (data.roleId) {
      const [role] = await db
        .select()
        .from(roles)
        .where(eq(roles.id, data.roleId))
        .limit(1);

      if (!role) {
        throw new AuthError("Rol no encontrado", 404);
      }
    }

    // Hashear la contraseña
    const passwordHash = await hashPassword(data.password);

    // Crear el usuario
    const [newUser] = await db
      .insert(users)
      .values({
        email: data.email,
        name: data.name,
        passwordHash,
        roleId: data.roleId,
      })
      .returning();

    // Obtener información del rol si existe
    let roleInfo = null;
    if (newUser.roleId) {
      const [role] = await db
        .select()
        .from(roles)
        .where(eq(roles.id, newUser.roleId))
        .limit(1);
      
      if (role) {
        roleInfo = { id: role.id, name: role.name };
      }
    }

    // Generar token
    const token = generateToken({ id: newUser.id, email: newUser.email });

    return {
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        roleId: newUser.roleId,
        role: roleInfo,
      },
      token,
    };
  } catch (error) {
    if (error instanceof AuthError) {
      throw error;
    }
    throw new AuthError("Error al registrar el usuario", 500);
  }
}

/**
 * Autentica un usuario en el sistema
 */
export async function loginUser(credentials: LoginInput): Promise<{
  user: Pick<User, "id" | "email" | "name" | "roleId"> & {
    role: { id: string; name: string } | null;
  };
  token: string;
}> {
  try {
    // Buscar usuario por email
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, credentials.email))
      .limit(1);

    if (!user) {
      throw new AuthError("Credenciales inválidas", 401);
    }

    // Verificar contraseña
    const isPasswordValid = await verifyPassword(credentials.password, user.passwordHash);

    if (!isPasswordValid) {
      throw new AuthError("Credenciales inválidas", 401);
    }

    // Obtener información del rol si existe
    let roleInfo = null;
    if (user.roleId) {
      const [role] = await db
        .select()
        .from(roles)
        .where(eq(roles.id, user.roleId))
        .limit(1);
      
      if (role) {
        roleInfo = { id: role.id, name: role.name };
      }
    }

    // Generar token
    const token = generateToken({ id: user.id, email: user.email });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        roleId: user.roleId,
        role: roleInfo,
      },
      token,
    };
  } catch (error) {
    if (error instanceof AuthError) {
      throw error;
    }
    throw new AuthError("Error al autenticar el usuario", 500);
  }
}

/**
 * Obtiene información del usuario actual basado en el token
 */
export async function getCurrentUser(token: string): Promise<{
  user: Pick<User, "id" | "email" | "name" | "roleId"> & {
    role: { id: string; name: string } | null;
  };
}> {
  try {
    // Verificar y decodificar el token
    const payload = verifyToken(token);

    // Buscar el usuario en la base de datos
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, payload.userId))
      .limit(1);

    if (!user) {
      throw new AuthError("Usuario no encontrado", 404);
    }

    // Obtener información del rol si existe
    let roleInfo = null;
    if (user.roleId) {
      const [role] = await db
        .select()
        .from(roles)
        .where(eq(roles.id, user.roleId))
        .limit(1);
      
      if (role) {
        roleInfo = { id: role.id, name: role.name };
      }
    }

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        roleId: user.roleId,
        role: roleInfo,
      },
    };
  } catch (error) {
    if (error instanceof AuthError) {
      throw error;
    }
    throw new AuthError("Error al obtener información del usuario", 500);
  }
}

/**
 * Obtiene el rol de un usuario por su ID
 */
export async function getUserRole(userId: string): Promise<{ name: string } | null> {
  try {
    const [user] = await db
      .select({
        roleName: roles.name,
      })
      .from(users)
      .leftJoin(roles, eq(users.roleId, roles.id))
      .where(eq(users.id, userId))
      .limit(1);

    if (!user || !user.roleName) {
      return null;
    }

    return { name: user.roleName };
  } catch (error) {
    throw new AuthError("Error al obtener el rol del usuario", 500);
  }
}