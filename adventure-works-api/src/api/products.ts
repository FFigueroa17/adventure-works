import express from "express";

import type DataResponse from "@/interfaces/data-response";
import type { Product } from "prisma";

import { dbService } from "@/services/database";

const router = express.Router();

/**
 * GET /api/v1/products
 *
 * Retrieves all active products with their inventory information.
 * Supports pagination via query parameters.
 *
 * @example
 * GET /api/v1/products?skip=0&take=10
 */
router.get<object, DataResponse<Product[]>>("/", async (req, res) => {
  try {
    const skip = req.query.skip ? Number.parseInt(req.query.skip as string, 10) : undefined;
    const take = req.query.take ? Number.parseInt(req.query.take as string, 10) : undefined;

    const products = await dbService.products.findAll({ skip, take });

    res.json({
      message: "Products retrieved successfully",
      data: products,
    });
  }
  catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({
      message: error instanceof Error ? error.message : "Internal server error",
      data: [],
    });
  }
});

/**
 * GET /api/v1/products/:id
 *
 * Retrieves a specific product by ID with inventory information.
 *
 * @param id - Product UUID
 * @example
 * GET /api/v1/products/123e4567-e89b-12d3-a456-426614174000
 */
router.get<{ id: string }, DataResponse<Product | null>>("/:id", async (
  req,
  res,
) => {
  try {
    const { id } = req.params;

    const product = await dbService.products.findById(id);

    if (!product) {
      res.status(404).json({
        message: "Product not found",
        data: null,
      });
    }

    res.json({
      message: "Product retrieved successfully",
      data: product,
    });
  }
  catch (error) {
    console.error("Error fetching product:", error);
    res.status(500).json({
      message: error instanceof Error ? error.message : "Internal server error",
      data: null,
    });
  }
});

export default router;
