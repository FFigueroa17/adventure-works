import { Router } from "express";

import {
  changeOrderStatusController,
  createSalesOrderHeaderController,
  deleteSalesOrderHeaderController,
  getAllSalesOrderHeadersController,
  getSalesOrderHeaderByIdController,
  updateSalesOrderHeaderController,
} from "../controllers/sales-order-header.controller.ts";
import { authenticateToken, requireAdminOrVendor } from "../middleware/auth.ts";
import { validateBody, validateParams, validateQuery } from "../middleware/validations.ts";
import {
  changeStatusSchema,
  createSalesOrderHeaderSchema,
  salesOrderHeaderParamsSchema,
  salesOrderHeaderQuerySchema,
  updateSalesOrderHeaderSchema,
} from "../schemas/sales-order-header.schema.ts";

const router = Router();

/**
 * POST /sales-order-headers
 * Crea una nueva orden de venta (ADMIN y VENDEDOR)
 */
router.post(
  "/",
  authenticateToken,
  requireAdminOrVendor(),
  validateBody(createSalesOrderHeaderSchema),
  createSalesOrderHeaderController,
);

/**
 * GET /sales-order-headers
 * Obtiene todas las órdenes de venta con paginación y filtros (ADMIN y VENDEDOR)
 */
router.get(
  "/",
  authenticateToken,
  requireAdminOrVendor(),
  validateQuery(salesOrderHeaderQuerySchema),
  getAllSalesOrderHeadersController,
);

/**
 * GET /sales-order-headers/:id
 * Obtiene una orden de venta por su ID (ADMIN y VENDEDOR)
 */
router.get(
  "/:id",
  authenticateToken,
  requireAdminOrVendor(),
  validateParams(salesOrderHeaderParamsSchema),
  getSalesOrderHeaderByIdController,
);

/**
 * PUT /sales-order-headers/:id
 * Actualiza una orden de venta existente (ADMIN y VENDEDOR)
 */
router.put(
  "/:id",
  authenticateToken,
  requireAdminOrVendor(),
  validateParams(salesOrderHeaderParamsSchema),
  validateBody(updateSalesOrderHeaderSchema),
  updateSalesOrderHeaderController,
);

/**
 * PATCH /sales-order-headers/:id/status
 * Cambia el estado de una orden de venta (ADMIN y VENDEDOR)
 */
router.patch(
  "/:id/status",
  authenticateToken,
  requireAdminOrVendor(),
  validateParams(salesOrderHeaderParamsSchema),
  validateBody(changeStatusSchema),
  changeOrderStatusController,
);

/**
 * DELETE /sales-order-headers/:id
 * Elimina una orden de venta (ADMIN y VENDEDOR)
 */
router.delete(
  "/:id",
  authenticateToken,
  requireAdminOrVendor(),
  validateParams(salesOrderHeaderParamsSchema),
  deleteSalesOrderHeaderController,
);

export default router;
