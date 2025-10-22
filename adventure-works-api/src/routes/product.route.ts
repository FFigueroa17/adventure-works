import { Router } from "express";

import {
  createProductController,
  deleteProductController,
  getAllProductsController,
  getAllProductsWithInventoryController,
  getProductByIdController,
  updateProductController,
} from "../controllers/product.controller.ts";
import { authenticateToken, requireAdminOrVendor } from "../middleware/auth.ts";
import { validateBody, validateParams, validateQuery } from "../middleware/validations.ts";
import {
  createProductSchema,
  productParamsSchema,
  productQuerySchema,
  updateProductSchema,
} from "../schemas/product.schema.ts";

const router = Router();

/**
 * POST /products
 * Crea un nuevo producto (ADMIN y VENDEDOR)
 */
router.post(
  "/",
  authenticateToken,
  requireAdminOrVendor(),
  validateBody(createProductSchema),
  createProductController,
);

/**
 * GET /products
 * Obtiene todos los productos con paginación y filtros (ADMIN y VENDEDOR)
 */
router.get(
  "/",
  authenticateToken,
  requireAdminOrVendor(),
  validateQuery(productQuerySchema),
  getAllProductsController,
);

/**
 * GET /products/with-inventory
 * Obtiene todos los productos con sus datos de inventario (quantity y location) (ADMIN y VENDEDOR)
 */
router.get(
  "/with-inventory",
  authenticateToken,
  requireAdminOrVendor(),
  validateQuery(productQuerySchema),
  getAllProductsWithInventoryController,
);

/**
 * GET /products/:id
 * Obtiene un producto por su ID (ADMIN y VENDEDOR)
 */
router.get(
  "/:id",
  authenticateToken,
  requireAdminOrVendor(),
  validateParams(productParamsSchema),
  getProductByIdController,
);

/**
 * PUT /products/:id
 * Actualiza un producto existente (ADMIN y VENDEDOR)
 */
router.put(
  "/:id",
  authenticateToken,
  requireAdminOrVendor(),
  validateParams(productParamsSchema),
  validateBody(updateProductSchema),
  updateProductController,
);

/**
 * DELETE /products/:id
 * Elimina un producto (ADMIN y VENDEDOR)
 */
router.delete(
  "/:id",
  authenticateToken,
  requireAdminOrVendor(),
  validateParams(productParamsSchema),
  deleteProductController,
);

export default router;
