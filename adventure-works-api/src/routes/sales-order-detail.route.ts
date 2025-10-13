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
 * Crea un nuevo detalle de orden de venta
 */
router.post(
  "/",
  validateBody(createSalesOrderDetailSchema),
  createSalesOrderDetailController,
);

/**
 * POST /sales-order-details/multiple
 * Crea múltiples detalles de orden de venta
 */
router.post(
  "/multiple",
  validateBody(createMultipleSalesOrderDetailsSchema),
  createMultipleSalesOrderDetailsController,
);

/**
 * GET /sales-order-details
 * Obtiene todos los detalles de orden con paginación y filtros
 */
router.get(
  "/",
  validateQuery(salesOrderDetailQuerySchema),
  getAllSalesOrderDetailsController,
);

/**
 * GET /sales-order-details/:id
 * Obtiene un detalle de orden por su ID
 */
router.get(
  "/:id",
  validateParams(salesOrderDetailParamsSchema),
  getSalesOrderDetailByIdController,
);

/**
 * GET /sales-order-details/order/:orderId
 * Obtiene todos los detalles de una orden específica
 */
router.get(
  "/order/:orderId",
  getSalesOrderDetailsByOrderIdController,
);

/**
 * PUT /sales-order-details/:id
 * Actualiza un detalle de orden existente
 */
router.put(
  "/:id",
  validateParams(salesOrderDetailParamsSchema),
  validateBody(updateSalesOrderDetailSchema),
  updateSalesOrderDetailController,
);

/**
 * DELETE /sales-order-details/:id
 * Elimina un detalle de orden
 */
router.delete(
  "/:id",
  validateParams(salesOrderDetailParamsSchema),
  deleteSalesOrderDetailController,
);

export default router;
