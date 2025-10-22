import { count, desc, eq, ilike } from "drizzle-orm";

import type { Role } from "../db/schema.ts";
import type { CreateRoleInput, RoleQueryParams, UpdateRoleInput } from "../schemas/role.schema.ts";

import { db } from "../db/connection.ts";
import { roles } from "../db/schema.ts";

/**
 * Error personalizado para operaciones de roles
 */
export class RoleError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "RoleError";
    this.status = status;
  }
}

/**
 * Crea un nuevo rol en el sistema
 * @param data - Datos del rol a crear
 * @returns El rol creado
 */
export async function createRole(data: CreateRoleInput): Promise<Role> {
  try {
    // Verificar si ya existe un rol con el mismo nombre
    const existingRole = await db
      .select()
      .from(roles)
      .where(eq(roles.name, data.name))
      .limit(1);

    if (existingRole.length > 0) {
      throw new RoleError("Ya existe un rol con este nombre", 409);
    }

    const [newRole] = await db
      .insert(roles)
      .values({
        name: data.name,
      })
      .returning();

    return newRole;
  }
  catch (error) {
    if (error instanceof RoleError) {
      throw error;
    }
    throw new RoleError("Error al crear el rol", 500);
  }
}

/**
 * Obtiene todos los roles con paginación y filtros
 * @param query - Parámetros de consulta (paginación, búsqueda)
 * @returns Lista paginada de roles
 */
export async function getAllRoles(query: RoleQueryParams) {
  const { page, limit, search } = query;
  const offset = (page - 1) * limit;

  try {
    // Construir condiciones de búsqueda
    const whereConditions = search
      ? ilike(roles.name, `%${search}%`)
      : undefined;

    // Obtener roles con paginación
    const rolesList = await db
      .select()
      .from(roles)
      .where(whereConditions)
      .orderBy(desc(roles.createdAt))
      .limit(limit)
      .offset(offset);

    // Obtener total de registros para paginación
    const [totalResult] = await db
      .select({ count: count() })
      .from(roles)
      .where(whereConditions);

    const total = totalResult.count;
    const totalPages = Math.ceil(total / limit);

    return {
      data: rolesList,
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
    throw new RoleError("Error al obtener los roles", 500);
  }
}

/**
 * Obtiene un rol por su ID
 * @param id - ID del rol
 * @returns El rol encontrado
 */
export async function getRoleById(id: string): Promise<Role> {
  try {
    const [role] = await db
      .select()
      .from(roles)
      .where(eq(roles.id, id))
      .limit(1);

    if (!role) {
      throw new RoleError("Rol no encontrado", 404);
    }

    return role;
  }
  catch (error) {
    if (error instanceof RoleError) {
      throw error;
    }
    throw new RoleError("Error al obtener el rol", 500);
  }
}

/**
 * Actualiza un rol existente
 * @param id - ID del rol a actualizar
 * @param data - Datos a actualizar
 * @returns El rol actualizado
 */
export async function updateRole(id: string, data: UpdateRoleInput): Promise<Role> {
  try {
    // Verificar que el rol existe
    const existingRole = await getRoleById(id);

    // Si se está cambiando el nombre, verificar que no exista otro rol con ese nombre
    if (data.name && data.name !== existingRole.name) {
      const duplicateRole = await db
        .select()
        .from(roles)
        .where(eq(roles.name, data.name))
        .limit(1);

      if (duplicateRole.length > 0) {
        throw new RoleError("Ya existe un rol con este nombre", 409);
      }
    }

    const [updatedRole] = await db
      .update(roles)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(roles.id, id))
      .returning();

    return updatedRole;
  }
  catch (error) {
    if (error instanceof RoleError) {
      throw error;
    }
    throw new RoleError("Error al actualizar el rol", 500);
  }
}

/**
 * Elimina un rol del sistema
 * @param id - ID del rol a eliminar
 */
export async function deleteRole(id: string): Promise<void> {
  try {
    // Verificar que el rol existe
    await getRoleById(id);

    await db
      .delete(roles)
      .where(eq(roles.id, id));
  }
  catch (error) {
    if (error instanceof RoleError) {
      throw error;
    }
    throw new RoleError("Error al eliminar el rol", 500);
  }
}
