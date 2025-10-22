import { Router } from "express";

import {
  createDteController,
  deleteDteController,
  getAllDtesController,
  getDteByIdController,
  getDteBySalesOrderIdController,
  updateDteController,
} from "../controllers/dte.controller.ts";
import { authenticateToken, requireAdminOrVendor } from "../middleware/auth.ts";
import { validateBody, validateParams, validateQuery } from "../middleware/validations.ts";
import {
  createDteSchema,
  dteParamsSchema,
  dteQuerySchema,
  updateDteSchema,
} from "../schemas/dte.schema.ts";

const router = Router();

/**
 * POST /dtes
 * Crea un nuevo DTE (ADMIN y VENDEDOR)
 */
router.post(
  "/",
  authenticateToken,
  requireAdminOrVendor(),
  validateBody(createDteSchema),
  createDteController,
);

/**
 * GET /dtes
 * Obtiene todos los DTEs con paginación y filtros (ADMIN y VENDEDOR)
 */
router.get(
  "/",
  authenticateToken,
  requireAdminOrVendor(),
  validateQuery(dteQuerySchema),
  getAllDtesController,
);

/**
 * GET /dtes/by-order/:salesOrderId
 * Obtiene un DTE por el ID de la orden de venta (ADMIN y VENDEDOR)
 */
router.get(
  "/by-order/:salesOrderId",
  authenticateToken,
  requireAdminOrVendor(),
  getDteBySalesOrderIdController,
);

/**
 * GET /dtes/:id
 * Obtiene un DTE por su ID (ADMIN y VENDEDOR)
 */
router.get(
  "/:id",
  authenticateToken,
  requireAdminOrVendor(),
  validateParams(dteParamsSchema),
  getDteByIdController,
);

/**
 * PUT /dtes/:id
 * Actualiza un DTE existente (ADMIN y VENDEDOR)
 */
router.put(
  "/:id",
  authenticateToken,
  requireAdminOrVendor(),
  validateParams(dteParamsSchema),
  validateBody(updateDteSchema),
  updateDteController,
);

/**
 * DELETE /dtes/:id
 * Elimina un DTE (ADMIN y VENDEDOR)
 */
router.delete(
  "/:id",
  authenticateToken,
  requireAdminOrVendor(),
  validateParams(dteParamsSchema),
  deleteDteController,
);

export default router;
