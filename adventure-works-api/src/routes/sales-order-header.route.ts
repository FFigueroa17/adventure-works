import { Router } from "express";

import {
  changeOrderStatusController,
  createSalesOrderHeaderController,
  deleteSalesOrderHeaderController,
  getAllSalesOrderHeadersController,
  getSalesOrderHeaderByIdController,
  updateSalesOrderHeaderController,
} from "../controllers/sales-order-header.controller.ts";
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
 * Crea una nueva orden de venta
 */
router.post(
  "/",
  validateBody(createSalesOrderHeaderSchema),
  createSalesOrderHeaderController,
);

/**
 * GET /sales-order-headers
 * Obtiene todas las órdenes de venta con paginación y filtros
 */
router.get(
  "/",
  validateQuery(salesOrderHeaderQuerySchema),
  getAllSalesOrderHeadersController,
);

/**
 * GET /sales-order-headers/:id
 * Obtiene una orden de venta por su ID
 */
router.get(
  "/:id",
  validateParams(salesOrderHeaderParamsSchema),
  getSalesOrderHeaderByIdController,
);

/**
 * PUT /sales-order-headers/:id
 * Actualiza una orden de venta existente
 */
router.put(
  "/:id",
  validateParams(salesOrderHeaderParamsSchema),
  validateBody(updateSalesOrderHeaderSchema),
  updateSalesOrderHeaderController,
);

/**
 * PATCH /sales-order-headers/:id/status
 * Cambia el estado de una orden de venta
 */
router.patch(
  "/:id/status",
  validateParams(salesOrderHeaderParamsSchema),
  validateBody(changeStatusSchema),
  changeOrderStatusController,
);

/**
 * DELETE /sales-order-headers/:id
 * Elimina una orden de venta
 */
router.delete(
  "/:id",
  validateParams(salesOrderHeaderParamsSchema),
  deleteSalesOrderHeaderController,
);

export default router;
