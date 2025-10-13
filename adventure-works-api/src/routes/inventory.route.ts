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
 * Crea un nuevo registro de inventario
 */
router.post(
  "/",
  validateBody(createInventorySchema),
  createInventoryController,
);

/**
 * GET /inventory
 * Obtiene todos los registros de inventario con paginación y filtros
 */
router.get(
  "/",
  validateQuery(inventoryQuerySchema),
  getAllInventoryController,
);

/**
 * GET /inventory/:id
 * Obtiene un registro de inventario por su ID
 */
router.get(
  "/:id",
  validateParams(inventoryParamsSchema),
  getInventoryByIdController,
);

/**
 * GET /inventory/product/:productId
 * Obtiene el inventario de un producto específico
 */
router.get(
  "/product/:productId",
  getInventoryByProductIdController,
);

/**
 * PUT /inventory/:id
 * Actualiza un registro de inventario existente
 */
router.put(
  "/:id",
  validateParams(inventoryParamsSchema),
  validateBody(updateInventorySchema),
  updateInventoryController,
);

/**
 * PATCH /inventory/:id/stock
 * Actualiza el stock (sumar o restar cantidad)
 */
router.patch(
  "/:id/stock",
  validateParams(inventoryParamsSchema),
  validateBody(stockOperationSchema),
  updateStockController,
);

/**
 * DELETE /inventory/:id
 * Elimina un registro de inventario
 */
router.delete(
  "/:id",
  validateParams(inventoryParamsSchema),
  deleteInventoryController,
);

export default router;
