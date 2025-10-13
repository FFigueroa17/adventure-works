import type { Request, Response } from "express";

import type {
  CreateRoleInput,
  RoleParams,
  RoleQueryParams,
  UpdateRoleInput,
} from "../schemas/role.schema.ts";

import {
  createRole,
  deleteRole,
  getAllRoles,
  getRoleById,
  RoleError,
  updateRole,
} from "../services/role.service.ts";

/**
 * Controlador para crear un nuevo rol
 */
export async function createRoleController(req: Request, res: Response) {
  const data = req.body as CreateRoleInput;

  try {
    const role = await createRole(data);

    res.status(201).json({
      success: true,
      message: "Rol creado exitosamente",
      data: role,
    });
  }
  catch (error) {
    if (error instanceof RoleError) {
      res.status(error.status).json({
        success: false,
        message: error.message,
        data: null,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Error interno del servidor",
      data: null,
    });
  }
}

/**
 * Controlador para obtener todos los roles con paginación
 */
export async function getAllRolesController(req: Request, res: Response) {
  const query = req.query as unknown as RoleQueryParams;

  try {
    const result = await getAllRoles(query);

    res.status(200).json({
      success: true,
      message: "Roles obtenidos exitosamente",
      data: result.data,
      pagination: result.pagination,
    });
  }
  catch (error) {
    if (error instanceof RoleError) {
      res.status(error.status).json({
        success: false,
        message: error.message,
        data: null,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Error interno del servidor",
      data: null,
    });
  }
}

/**
 * Controlador para obtener un rol por ID
 */
export async function getRoleByIdController(req: Request, res: Response) {
  const { id } = req.params as RoleParams;

  try {
    const role = await getRoleById(id);

    res.status(200).json({
      success: true,
      message: "Rol obtenido exitosamente",
      data: role,
    });
  }
  catch (error) {
    if (error instanceof RoleError) {
      res.status(error.status).json({
        success: false,
        message: error.message,
        data: null,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Error interno del servidor",
      data: null,
    });
  }
}

/**
 * Controlador para actualizar un rol
 */
export async function updateRoleController(req: Request, res: Response) {
  const { id } = req.params as RoleParams;
  const data = req.body as UpdateRoleInput;

  try {
    const role = await updateRole(id, data);

    res.status(200).json({
      success: true,
      message: "Rol actualizado exitosamente",
      data: role,
    });
  }
  catch (error) {
    if (error instanceof RoleError) {
      res.status(error.status).json({
        success: false,
        message: error.message,
        data: null,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Error interno del servidor",
      data: null,
    });
  }
}

/**
 * Controlador para eliminar un rol
 */
export async function deleteRoleController(req: Request, res: Response) {
  const { id } = req.params as RoleParams;

  try {
    await deleteRole(id);

    res.status(200).json({
      success: true,
      message: "Rol eliminado exitosamente",
      data: null,
    });
  }
  catch (error) {
    if (error instanceof RoleError) {
      res.status(error.status).json({
        success: false,
        message: error.message,
        data: null,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Error interno del servidor",
      data: null,
    });
  }
}
