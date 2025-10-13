import type { Request, Response } from "express";

import type {
  CreateProductInput,
  ProductParams,
  ProductQueryParams,
  UpdateProductInput,
} from "../schemas/product.schema.ts";

import {
  createProduct,
  deleteProduct,
  getAllProducts,
  getProductById,
  ProductError,
  updateProduct,
} from "../services/product.service.ts";

/**
 * Controlador para crear un nuevo producto
 */
export async function createProductController(req: Request, res: Response) {
  const data = req.body as CreateProductInput;

  try {
    const product = await createProduct(data);

    res.status(201).json({
      success: true,
      message: "Producto creado exitosamente",
      data: product,
    });
  }
  catch (error) {
    if (error instanceof ProductError) {
      res.status(error.status).json({
        success: false,
        message: error.message,
        data: null,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Error interno del servidor",
      data: null,
    });
  }
}

/**
 * Controlador para obtener todos los productos con paginación
 */
export async function getAllProductsController(req: Request, res: Response) {
  const query = req.query as unknown as ProductQueryParams;

  try {
    const result = await getAllProducts(query);

    res.status(200).json({
      success: true,
      message: "Productos obtenidos exitosamente",
      data: result.data,
      pagination: result.pagination,
    });
  }
  catch (error) {
    if (error instanceof ProductError) {
      res.status(error.status).json({
        success: false,
        message: error.message,
        data: null,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Error interno del servidor",
      data: null,
    });
  }
}

/**
 * Controlador para obtener un producto por ID
 */
export async function getProductByIdController(req: Request, res: Response) {
  const { id } = req.params as ProductParams;

  try {
    const product = await getProductById(id);

    res.status(200).json({
      success: true,
      message: "Producto obtenido exitosamente",
      data: product,
    });
  }
  catch (error) {
    if (error instanceof ProductError) {
      res.status(error.status).json({
        success: false,
        message: error.message,
        data: null,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Error interno del servidor",
      data: null,
    });
  }
}

/**
 * Controlador para actualizar un producto
 */
export async function updateProductController(req: Request, res: Response) {
  const { id } = req.params as ProductParams;
  const data = req.body as UpdateProductInput;

  try {
    const product = await updateProduct(id, data);

    res.status(200).json({
      success: true,
      message: "Producto actualizado exitosamente",
      data: product,
    });
  }
  catch (error) {
    if (error instanceof ProductError) {
      res.status(error.status).json({
        success: false,
        message: error.message,
        data: null,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Error interno del servidor",
      data: null,
    });
  }
}

/**
 * Controlador para eliminar un producto
 */
export async function deleteProductController(req: Request, res: Response) {
  const { id } = req.params as ProductParams;

  try {
    await deleteProduct(id);

    res.status(200).json({
      success: true,
      message: "Producto eliminado exitosamente",
      data: null,
    });
  }
  catch (error) {
    if (error instanceof ProductError) {
      res.status(error.status).json({
        success: false,
        message: error.message,
        data: null,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Error interno del servidor",
      data: null,
    });
  }
}
