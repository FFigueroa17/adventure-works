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
 * Crea un nuevo usuario
 */
router.post(
  "/",
  validateBody(createUserSchema),
  createUserController,
);

/**
 * GET /users
 * Obtiene todos los usuarios con paginación y filtros
 */
router.get(
  "/",
  validateQuery(userQuerySchema),
  getAllUsersController,
);

/**
 * GET /users/:id
 * Obtiene un usuario por su ID
 */
router.get(
  "/:id",
  validateParams(userParamsSchema),
  getUserByIdController,
);

/**
 * PUT /users/:id
 * Actualiza un usuario existente
 */
router.put(
  "/:id",
  validateParams(userParamsSchema),
  validateBody(updateUserSchema),
  updateUserController,
);

/**
 * PATCH /users/:id/password
 * Cambia la contraseña de un usuario
 */
router.patch(
  "/:id/password",
  validateParams(userParamsSchema),
  validateBody(changePasswordSchema),
  changePasswordController,
);

/**
 * DELETE /users/:id
 * Elimina un usuario
 */
router.delete(
  "/:id",
  validateParams(userParamsSchema),
  deleteUserController,
);

export default router;
