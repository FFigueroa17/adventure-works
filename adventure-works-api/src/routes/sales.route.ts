import { Router } from "express";

import { newSaleController } from "../controllers/sales.controller.ts";
import { authenticateToken } from "../middleware/auth.ts";
import { validateBody } from "../middleware/validations.ts";
import { newSaleSchema } from "../schemas/sales.schema.ts";

const router = Router();

/**
 * POST /sales/newSale
 * Registra una nueva venta completa (orden, detalles, actualización de inventario y DTE)
 * Requiere autenticación
 */
router.post(
  "/newSale",
  authenticateToken,
  validateBody(newSaleSchema),
  newSaleController,
);

export default router;

