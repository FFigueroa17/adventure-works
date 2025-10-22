import { Router } from "express";

import {
  createMultipleSalesOrderDetailsController,
  createSalesOrderDetailController,
  deleteSalesOrderDetailController,
  getAllSalesOrderDetailsController,
  getSalesOrderDetailByIdController,
  getSalesOrderDetailsByOrderIdController,
  updateSalesOrderDetailController,
} from "../controllers/sales-order-detail.controller.ts";
import { authenticateToken, requireAdminOrVendor } from "../middleware/auth.ts";
import { validateBody, validateParams, validateQuery } from "../middleware/validations.ts";
import {
  createMultipleSalesOrderDetailsSchema,
  createSalesOrderDetailSchema,
  salesOrderDetailParamsSchema,
  salesOrderDetailQuerySchema,
  updateSalesOrderDetailSchema,
} from "../schemas/sales-order-detail.schema.ts";

const router = Router();

/**
 * POST /sales-order-details
 * Crea un nuevo detalle de orden de venta (ADMIN y VENDEDOR)
 */
router.post(
  "/",
  authenticateToken,
  requireAdminOrVendor(),
  validateBody(createSalesOrderDetailSchema),
  createSalesOrderDetailController,
);

/**
 * POST /sales-order-details/multiple
 * Crea múltiples detalles de orden de venta (ADMIN y VENDEDOR)
 */
router.post(
  "/multiple",
  authenticateToken,
  requireAdminOrVendor(),
  validateBody(createMultipleSalesOrderDetailsSchema),
  createMultipleSalesOrderDetailsController,
);

/**
 * GET /sales-order-details
 * Obtiene todos los detalles de orden con paginación y filtros (ADMIN y VENDEDOR)
 */
router.get(
  "/",
  authenticateToken,
  requireAdminOrVendor(),
  validateQuery(salesOrderDetailQuerySchema),
  getAllSalesOrderDetailsController,
);

/**
 * GET /sales-order-details/:id
 * Obtiene un detalle de orden por su ID (ADMIN y VENDEDOR)
 */
router.get(
  "/:id",
  authenticateToken,
  requireAdminOrVendor(),
  validateParams(salesOrderDetailParamsSchema),
  getSalesOrderDetailByIdController,
);

/**
 * GET /sales-order-details/order/:orderId
 * Obtiene todos los detalles de una orden específica (ADMIN y VENDEDOR)
 */
router.get(
  "/order/:orderId",
  authenticateToken,
  requireAdminOrVendor(),
  getSalesOrderDetailsByOrderIdController,
);

/**
 * PUT /sales-order-details/:id
 * Actualiza un detalle de orden existente (ADMIN y VENDEDOR)
 */
router.put(
  "/:id",
  authenticateToken,
  requireAdminOrVendor(),
  validateParams(salesOrderDetailParamsSchema),
  validateBody(updateSalesOrderDetailSchema),
  updateSalesOrderDetailController,
);

/**
 * DELETE /sales-order-details/:id
 * Elimina un detalle de orden (ADMIN y VENDEDOR)
 */
router.delete(
  "/:id",
  authenticateToken,
  requireAdminOrVendor(),
  validateParams(salesOrderDetailParamsSchema),
  deleteSalesOrderDetailController,
);

export default router;
