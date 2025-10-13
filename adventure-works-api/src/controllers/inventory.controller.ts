import type { Request, Response } from "express";

import type {
  CreateInventoryInput,
  InventoryParams,
  InventoryQueryParams,
  StockOperationInput,
  UpdateInventoryInput,
} from "../schemas/inventory.schema.ts";

import {
  createInventory,
  deleteInventory,
  getAllInventory,
  getInventoryById,
  getInventoryByProductId,
  InventoryError,
  updateInventory,
  updateStock,
} from "../services/inventory.service.ts";

/**
 * Controlador para crear un nuevo registro de inventario
 */
export async function createInventoryController(req: Request, res: Response) {
  const data = req.body as CreateInventoryInput;

  try {
    const inventoryRecord = await createInventory(data);

    res.status(201).json({
      success: true,
      message: "Registro de inventario creado exitosamente",
      data: inventoryRecord,
    });
  }
  catch (error) {
    if (error instanceof InventoryError) {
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
 * Controlador para obtener todos los registros de inventario con paginación
 */
export async function getAllInventoryController(req: Request, res: Response) {
  const query = req.query as unknown as InventoryQueryParams;

  try {
    const result = await getAllInventory(query);

    res.status(200).json({
      success: true,
      message: "Registros de inventario obtenidos exitosamente",
      data: result.data,
      pagination: result.pagination,
    });
  }
  catch (error) {
    if (error instanceof InventoryError) {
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
 * Controlador para obtener un registro de inventario por ID
 */
export async function getInventoryByIdController(req: Request, res: Response) {
  const { id } = req.params as InventoryParams;

  try {
    const inventoryRecord = await getInventoryById(id);

    res.status(200).json({
      success: true,
      message: "Registro de inventario obtenido exitosamente",
      data: inventoryRecord,
    });
  }
  catch (error) {
    if (error instanceof InventoryError) {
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
 * Controlador para obtener el inventario de un producto específico
 */
export async function getInventoryByProductIdController(req: Request, res: Response) {
  const { productId } = req.params;

  try {
    const inventoryRecord = await getInventoryByProductId(productId);

    if (!inventoryRecord) {
      res.status(404).json({
        success: false,
        message: "No se encontró inventario para este producto",
        data: null,
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Inventario del producto obtenido exitosamente",
      data: inventoryRecord,
    });
  }
  catch (error) {
    if (error instanceof InventoryError) {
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
 * Controlador para actualizar un registro de inventario
 */
export async function updateInventoryController(req: Request, res: Response) {
  const { id } = req.params as InventoryParams;
  const data = req.body as UpdateInventoryInput;

  try {
    const inventoryRecord = await updateInventory(id, data);

    res.status(200).json({
      success: true,
      message: "Registro de inventario actualizado exitosamente",
      data: inventoryRecord,
    });
  }
  catch (error) {
    if (error instanceof InventoryError) {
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
 * Controlador para actualizar el stock (sumar o restar cantidad)
 */
export async function updateStockController(req: Request, res: Response) {
  const { id } = req.params as InventoryParams;
  const operation = req.body as StockOperationInput;

  try {
    const inventoryRecord = await updateStock(id, operation);

    res.status(200).json({
      success: true,
      message: `Stock ${operation.operation === "add" ? "aumentado" : "reducido"} exitosamente`,
      data: inventoryRecord,
    });
  }
  catch (error) {
    if (error instanceof InventoryError) {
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
 * Controlador para eliminar un registro de inventario
 */
export async function deleteInventoryController(req: Request, res: Response) {
  const { id } = req.params as InventoryParams;

  try {
    await deleteInventory(id);

    res.status(200).json({
      success: true,
      message: "Registro de inventario eliminado exitosamente",
      data: null,
    });
  }
  catch (error) {
    if (error instanceof InventoryError) {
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
