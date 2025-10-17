import { Router } from "express";

import {
  createInventoryController,
  deleteInventoryController,
  getAllInventoryController,
  getInventoryByIdController,
  getInventoryByProductIdController,
  updateInventoryController,
  updateStockController,
} from "../controllers/inventory.controller.ts";
import { authenticateToken, requireAdminOrVendor } from "../middleware/auth.ts";
import { validateBody, validateParams, validateQuery } from "../middleware/validations.ts";
import {
  createInventorySchema,
  inventoryParamsSchema,
  inventoryQuerySchema,
  stockOperationSchema,
  updateInventorySchema,
} from "../schemas/inventory.schema.ts";

const router = Router();

/**
 * POST /inventory
 * Crea un nuevo registro de inventario (ADMIN y VENDEDOR)
 */
router.post(
  "/",
  authenticateToken,
  requireAdminOrVendor(),
  validateBody(createInventorySchema),
  createInventoryController,
);

/**
 * GET /inventory
 * Obtiene todos los registros de inventario con paginación y filtros (ADMIN y VENDEDOR)
 */
router.get(
  "/",
  authenticateToken,
  requireAdminOrVendor(),
  validateQuery(inventoryQuerySchema),
  getAllInventoryController,
);

/**
 * GET /inventory/:id
 * Obtiene un registro de inventario por su ID (ADMIN y VENDEDOR)
 */
router.get(
  "/:id",
  authenticateToken,
  requireAdminOrVendor(),
  validateParams(inventoryParamsSchema),
  getInventoryByIdController,
);

/**
 * GET /inventory/product/:productId
 * Obtiene el inventario de un producto específico (ADMIN y VENDEDOR)
 */
router.get(
  "/product/:productId",
  authenticateToken,
  requireAdminOrVendor(),
  getInventoryByProductIdController,
);

/**
 * PUT /inventory/:id
 * Actualiza un registro de inventario existente (ADMIN y VENDEDOR)
 */
router.put(
  "/:id",
  authenticateToken,
  requireAdminOrVendor(),
  validateParams(inventoryParamsSchema),
  validateBody(updateInventorySchema),
  updateInventoryController,
);

/**
 * PATCH /inventory/:id/stock
 * Actualiza el stock (sumar o restar cantidad) (ADMIN y VENDEDOR)
 */
router.patch(
  "/:id/stock",
  authenticateToken,
  requireAdminOrVendor(),
  validateParams(inventoryParamsSchema),
  validateBody(stockOperationSchema),
  updateStockController,
);

/**
 * DELETE /inventory/:id
 * Elimina un registro de inventario (ADMIN y VENDEDOR)
 */
router.delete(
  "/:id",
  authenticateToken,
  requireAdminOrVendor(),
  validateParams(inventoryParamsSchema),
  deleteInventoryController,
);

export default router;
