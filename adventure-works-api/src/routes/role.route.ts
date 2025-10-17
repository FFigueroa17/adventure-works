import { Router } from "express";

import {
  createRoleController,
  deleteRoleController,
  getAllRolesController,
  getRoleByIdController,
  updateRoleController,
} from "../controllers/role.controller.ts";
import { authenticateToken, requireAdmin } from "../middleware/auth.ts";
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
 * Crea un nuevo rol (solo ADMIN)
 */
router.post(
  "/",
  authenticateToken,
  requireAdmin(),
  validateBody(createRoleSchema),
  createRoleController,
);

/**
 * GET /roles
 * Obtiene todos los roles con paginación y filtros (solo ADMIN)
 */
router.get(
  "/",
  authenticateToken,
  requireAdmin(),
  validateQuery(roleQuerySchema),
  getAllRolesController,
);

/**
 * GET /roles/:id
 * Obtiene un rol por su ID (solo ADMIN)
 */
router.get(
  "/:id",
  authenticateToken,
  requireAdmin(),
  validateParams(roleParamsSchema),
  getRoleByIdController,
);

/**
 * PUT /roles/:id
 * Actualiza un rol existente (solo ADMIN)
 */
router.put(
  "/:id",
  authenticateToken,
  requireAdmin(),
  validateParams(roleParamsSchema),
  validateBody(updateRoleSchema),
  updateRoleController,
);

/**
 * DELETE /roles/:id
 * Elimina un rol (solo ADMIN)
 */
router.delete(
  "/:id",
  authenticateToken,
  requireAdmin(),
  validateParams(roleParamsSchema),
  deleteRoleController,
);

export default router;
