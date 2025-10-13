import { Router } from "express";

import {
  createProductController,
  deleteProductController,
  getAllProductsController,
  getProductByIdController,
  updateProductController,
} from "../controllers/product.controller.ts";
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
 * Crea un nuevo producto
 */
router.post(
  "/",
  validateBody(createProductSchema),
  createProductController,
);

/**
 * GET /products
 * Obtiene todos los productos con paginación y filtros
 */
router.get(
  "/",
  validateQuery(productQuerySchema),
  getAllProductsController,
);

/**
 * GET /products/:id
 * Obtiene un producto por su ID
 */
router.get(
  "/:id",
  validateParams(productParamsSchema),
  getProductByIdController,
);

/**
 * PUT /products/:id
 * Actualiza un producto existente
 */
router.put(
  "/:id",
  validateParams(productParamsSchema),
  validateBody(updateProductSchema),
  updateProductController,
);

/**
 * DELETE /products/:id
 * Elimina un producto
 */
router.delete(
  "/:id",
  validateParams(productParamsSchema),
  deleteProductController,
);

export default router;
