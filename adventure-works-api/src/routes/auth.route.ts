import { Router } from "express";

import { login, register, whoami } from "../controllers/auth.controller.ts";
import { authenticateToken } from "../middleware/auth.ts";
import { validateBody } from "../middleware/validations.ts";
import { loginSchema, registerSchema } from "../schemas/auth.schema.ts";

const router = Router();

/**
 * @route POST /auth/register
 * @desc Registrar un nuevo usuario
 * @access Public
 */
router.post(
  "/register",
  validateBody(registerSchema),
  register,
);

/**
 * @route POST /auth/login
 * @desc Autenticar un usuario
 * @access Public
 */
router.post(
  "/login",
  validateBody(loginSchema),
  login,
);

/**
 * @route GET /auth/whoami
 * @desc Obtener información del usuario actual
 * @access Private
 */
router.get(
  "/whoami",
  authenticateToken,
  whoami,
);

export default router;
