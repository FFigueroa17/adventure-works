import { Router } from "express";

import {
  changePasswordController,
  createUserController,
  deleteUserController,
  getAllUsersController,
  getUserByIdController,
  login,
  updateUserController,
} from "../controllers/user.controller.ts";
import { authenticateToken, requireAdmin } from "../middleware/auth.ts";
import { validateBody, validateParams, validateQuery } from "../middleware/validations.ts";
import {
  changePasswordSchema,
  createUserSchema,
  updateUserSchema,
  userLoginSchema,
  userParamsSchema,
  userQuerySchema,
} from "../schemas/user.schema.ts";

const router = Router();

/**
 * POST /users/login
 * Autentica un usuario en el sistema
 */
router.post(
  "/login",
  validateBody(userLoginSchema),
  login,
);

/**
 * POST /users
 * Crea un nuevo usuario (solo ADMIN)
 */
router.post(
  "/",
  authenticateToken,
  requireAdmin(),
  validateBody(createUserSchema),
  createUserController,
);

/**
 * GET /users
 * Obtiene todos los usuarios con paginación y filtros (solo ADMIN)
 */
router.get(
  "/",
  authenticateToken,
  requireAdmin(),
  validateQuery(userQuerySchema),
  getAllUsersController,
);

/**
 * GET /users/:id
 * Obtiene un usuario por su ID (solo ADMIN)
 */
router.get(
  "/:id",
  authenticateToken,
  requireAdmin(),
  validateParams(userParamsSchema),
  getUserByIdController,
);

/**
 * PUT /users/:id
 * Actualiza un usuario existente (solo ADMIN)
 */
router.put(
  "/:id",
  authenticateToken,
  requireAdmin(),
  validateParams(userParamsSchema),
  validateBody(updateUserSchema),
  updateUserController,
);

/**
 * PATCH /users/:id/password
 * Cambia la contraseña de un usuario (solo ADMIN)
 */
router.patch(
  "/:id/password",
  authenticateToken,
  requireAdmin(),
  validateParams(userParamsSchema),
  validateBody(changePasswordSchema),
  changePasswordController,
);

/**
 * DELETE /users/:id
 * Elimina un usuario (solo ADMIN)
 */
router.delete(
  "/:id",
  authenticateToken,
  requireAdmin(),
  validateParams(userParamsSchema),
  deleteUserController,
);

export default router;
