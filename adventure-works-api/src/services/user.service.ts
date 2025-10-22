import bcrypt from "bcryptjs";
import { and, count, desc, eq, ilike } from "drizzle-orm";

import type { User } from "../db/schema.ts";
import type {
  ChangePasswordInput,
  CreateUserInput,
  UpdateUserInput,
  UserLoginInput,
  UserQueryParams,
} from "../schemas/user.schema.ts";

import { db } from "../db/connection.ts";
import { roles, users } from "../db/schema.ts";

/**
 * Error personalizado para operaciones de usuarios
 */
export class UserError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "UserError";
    this.status = status;
  }
}

/**
 * Error personalizado para autenticación
 */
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

/**
 * Autentica un usuario en el sistema
 * @param credentials - Credenciales de login
 * @returns Información del usuario y token
 */
export async function loginUser(credentials: UserLoginInput): Promise<LoginResult> {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, credentials.email))
    .limit(1);

  if (!user) {
    throw new AuthenticationError("Credenciales inválidas");
  }

  // Verificar contraseña con bcrypt
  const isPasswordValid = await bcrypt.compare(credentials.password, user.passwordHash);

  if (!isPasswordValid) {
    throw new AuthenticationError("Credenciales inválidas");
  }

  // TODO: Implementar generación real de JWT/Session token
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

/**
 * Crea un nuevo usuario en el sistema
 * @param data - Datos del usuario a crear
 * @returns El usuario creado
 */
export async function createUser(data: CreateUserInput): Promise<User> {
  try {
    // Verificar si ya existe un usuario con el mismo email
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.email, data.email))
      .limit(1);

    if (existingUser.length > 0) {
      throw new UserError("Ya existe un usuario con este email", 409);
    }

    // Si se proporciona un roleId, verificar que el rol existe
    if (data.roleId) {
      const [role] = await db
        .select()
        .from(roles)
        .where(eq(roles.id, data.roleId))
        .limit(1);

      if (!role) {
        throw new UserError("Rol no encontrado", 404);
      }
    }

    // Hashear contraseña con bcrypt
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(data.password, saltRounds);

    const [newUser] = await db
      .insert(users)
      .values({
        email: data.email,
        name: data.name,
        passwordHash,
        roleId: data.roleId,
      })
      .returning();

    return newUser;
  }
  catch (error) {
    if (error instanceof UserError) {
      throw error;
    }
    throw new UserError("Error al crear el usuario", 500);
  }
}

/**
 * Obtiene todos los usuarios con paginación y filtros
 * @param query - Parámetros de consulta (paginación, búsqueda, filtro por rol)
 * @returns Lista paginada de usuarios
 */
export async function getAllUsers(query: UserQueryParams) {
  const { page, limit, search, roleId } = query;
  const offset = (page - 1) * limit;

  try {
    // Construir condiciones de búsqueda
    const whereConditions = [];

    if (search) {
      whereConditions.push(
        ilike(users.name, `%${search}%`),
      );
    }

    if (roleId) {
      whereConditions.push(eq(users.roleId, roleId));
    }

    const whereClause = whereConditions.length > 0
      ? and(...whereConditions)
      : undefined;

    // Obtener usuarios con información del rol
    const usersList = await db
      .select({
        id: users.id,
        email: users.email,
        name: users.name,
        roleId: users.roleId,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
        role: {
          id: roles.id,
          name: roles.name,
        },
      })
      .from(users)
      .leftJoin(roles, eq(users.roleId, roles.id))
      .where(whereClause)
      .orderBy(desc(users.createdAt))
      .limit(limit)
      .offset(offset);

    // Obtener total de registros para paginación
    const [totalResult] = await db
      .select({ count: count() })
      .from(users)
      .where(whereClause);

    const total = totalResult.count;
    const totalPages = Math.ceil(total / limit);

    return {
      data: usersList,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }
  catch {
    throw new UserError("Error al obtener los usuarios", 500);
  }
}

/**
 * Obtiene un usuario por su ID
 * @param id - ID del usuario
 * @returns El usuario encontrado
 */
export async function getUserById(id: string): Promise<User> {
  try {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    if (!user) {
      throw new UserError("Usuario no encontrado", 404);
    }

    return user;
  }
  catch (error) {
    if (error instanceof UserError) {
      throw error;
    }
    throw new UserError("Error al obtener el usuario", 500);
  }
}

/**
 * Actualiza un usuario existente
 * @param id - ID del usuario a actualizar
 * @param data - Datos a actualizar
 * @returns El usuario actualizado
 */
export async function updateUser(id: string, data: UpdateUserInput): Promise<User> {
  try {
    // Verificar que el usuario existe
    const existingUser = await getUserById(id);

    // Si se está cambiando el email, verificar que no exista otro usuario con ese email
    if (data.email && data.email !== existingUser.email) {
      const duplicateUser = await db
        .select()
        .from(users)
        .where(eq(users.email, data.email))
        .limit(1);

      if (duplicateUser.length > 0) {
        throw new UserError("Ya existe un usuario con este email", 409);
      }
    }

    // Si se está cambiando el rol, verificar que existe
    if (data.roleId && data.roleId !== existingUser.roleId) {
      const [role] = await db
        .select()
        .from(roles)
        .where(eq(roles.id, data.roleId))
        .limit(1);

      if (!role) {
        throw new UserError("Rol no encontrado", 404);
      }
    }

    // Preparar datos de actualización
    const updateData: Partial<typeof users.$inferInsert> = {
      ...data,
      updatedAt: new Date(),
    };

    // Si se está cambiando la contraseña, hashearla
    if (data.password) {
      const saltRounds = 12;
      updateData.passwordHash = await bcrypt.hash(data.password, saltRounds);
      delete (updateData as Record<string, unknown>).password;
    }

    const [updatedUser] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, id))
      .returning();

    return updatedUser;
  }
  catch (error) {
    if (error instanceof UserError) {
      throw error;
    }
    throw new UserError("Error al actualizar el usuario", 500);
  }
}

/**
 * Cambia la contraseña de un usuario
 * @param id - ID del usuario
 * @param data - Datos de cambio de contraseña
 */
export async function changeUserPassword(id: string, data: ChangePasswordInput): Promise<void> {
  try {
    // Verificar que el usuario existe
    await getUserById(id);

    // Obtener el usuario para verificar la contraseña actual
    const [currentUser] = await db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    if (!currentUser) {
      throw new UserError("Usuario no encontrado", 404);
    }

    // Verificar contraseña actual con bcrypt
    const isCurrentPasswordValid = await bcrypt.compare(data.currentPassword, currentUser.passwordHash);

    if (!isCurrentPasswordValid) {
      throw new UserError("Contraseña actual incorrecta", 400);
    }

    // Hashear nueva contraseña con bcrypt
    const saltRounds = 12;
    const newPasswordHash = await bcrypt.hash(data.newPassword, saltRounds);

    await db
      .update(users)
      .set({
        passwordHash: newPasswordHash,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id));
  }
  catch (error) {
    if (error instanceof UserError) {
      throw error;
    }
    throw new UserError("Error al cambiar la contraseña", 500);
  }
}

/**
 * Elimina un usuario del sistema
 * @param id - ID del usuario a eliminar
 */
export async function deleteUser(id: string): Promise<void> {
  try {
    // Verificar que el usuario existe
    await getUserById(id);

    await db
      .delete(users)
      .where(eq(users.id, id));
  }
  catch (error) {
    if (error instanceof UserError) {
      throw error;
    }
    throw new UserError("Error al eliminar el usuario", 500);
  }
}
