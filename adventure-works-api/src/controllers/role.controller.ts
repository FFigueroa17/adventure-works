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
 * @swagger
 * /api/roles:
 *   post:
 *     summary: Crear un nuevo rol
 *     description: Crea un nuevo rol en el sistema (requiere permisos de administrador)
 *     tags: [Roles]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 maxLength: 64
 *                 example: "Vendedor"
 *     responses:
 *       201:
 *         description: Rol creado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                           format: uuid
 *                         name:
 *                           type: string
 *                         createdAt:
 *                           type: string
 *                           format: date-time
 *                         updatedAt:
 *                           type: string
 *                           format: date-time
 *       400:
 *         description: Datos de entrada inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: No autorizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: El rol ya existe
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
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
 * @swagger
 * /api/roles:
 *   get:
 *     summary: Obtener lista de roles
 *     description: Retorna una lista paginada de roles con filtros opcionales
 *     tags: [Roles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Número de página
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Cantidad de elementos por página
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Término de búsqueda para filtrar roles
 *     responses:
 *       200:
 *         description: Lista de roles obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                             format: uuid
 *                           name:
 *                             type: string
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *                           updatedAt:
 *                             type: string
 *                             format: date-time
 *                     pagination:
 *                       $ref: '#/components/schemas/PaginationInfo'
 *       401:
 *         description: No autorizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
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
