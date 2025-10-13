import { Router } from "express";

import {
  createRoleController,
  deleteRoleController,
  getAllRolesController,
  getRoleByIdController,
  updateRoleController,
} from "../controllers/role.controller.ts";
import { validateBody, validateParams, validateQuery } from "../middleware/validations.ts";
import {
  createRoleSchema,
  roleParamsSchema,
  roleQuerySchema,
  updateRoleSchema,
} from "../schemas/role.schema.ts";

const router = Router();

/**
 * POST /roles
 * Crea un nuevo rol
 */
router.post(
  "/",
  validateBody(createRoleSchema),
  createRoleController,
);

/**
 * GET /roles
 * Obtiene todos los roles con paginación y filtros
 */
router.get(
  "/",
  validateQuery(roleQuerySchema),
  getAllRolesController,
);

/**
 * GET /roles/:id
 * Obtiene un rol por su ID
 */
router.get(
  "/:id",
  validateParams(roleParamsSchema),
  getRoleByIdController,
);

/**
 * PUT /roles/:id
 * Actualiza un rol existente
 */
router.put(
  "/:id",
  validateParams(roleParamsSchema),
  validateBody(updateRoleSchema),
  updateRoleController,
);

/**
 * DELETE /roles/:id
 * Elimina un rol
 */
router.delete(
  "/:id",
  validateParams(roleParamsSchema),
  deleteRoleController,
);

export default router;
