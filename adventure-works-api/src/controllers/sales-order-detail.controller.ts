import type { Request, Response } from "express";

import type {
  CreateMultipleSalesOrderDetailsInput,
  CreateSalesOrderDetailInput,
  SalesOrderDetailParams,
  SalesOrderDetailQueryParams,
  UpdateSalesOrderDetailInput,
} from "../schemas/sales-order-detail.schema.ts";

import {
  createMultipleSalesOrderDetails,
  createSalesOrderDetail,
  deleteSalesOrderDetail,
  getAllSalesOrderDetails,
  getSalesOrderDetailById,
  getSalesOrderDetailsByOrderId,
  SalesOrderDetailError,
  updateSalesOrderDetail,
} from "../services/sales-order-detail.service.ts";

/**
 * Controlador para crear un nuevo detalle de orden de venta
 */
export async function createSalesOrderDetailController(req: Request, res: Response) {
  const data = req.body as CreateSalesOrderDetailInput;

  try {
    const detail = await createSalesOrderDetail(data);

    res.status(201).json({
      success: true,
      message: "Detalle de orden creado exitosamente",
      data: detail,
    });
  }
  catch (error) {
    if (error instanceof SalesOrderDetailError) {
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
 * Controlador para crear múltiples detalles de orden de venta
 */
export async function createMultipleSalesOrderDetailsController(req: Request, res: Response) {
  const data = req.body as CreateMultipleSalesOrderDetailsInput;

  try {
    const details = await createMultipleSalesOrderDetails(data);

    res.status(201).json({
      success: true,
      message: "Detalles de orden creados exitosamente",
      data: details,
    });
  }
  catch (error) {
    if (error instanceof SalesOrderDetailError) {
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
 * Controlador para obtener todos los detalles de orden con paginación
 */
export async function getAllSalesOrderDetailsController(req: Request, res: Response) {
  const query = req.query as unknown as SalesOrderDetailQueryParams;

  try {
    const result = await getAllSalesOrderDetails(query);

    res.status(200).json({
      success: true,
      message: "Detalles de orden obtenidos exitosamente",
      data: result.data,
      pagination: result.pagination,
    });
  }
  catch (error) {
    if (error instanceof SalesOrderDetailError) {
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
 * Controlador para obtener un detalle de orden por ID
 */
export async function getSalesOrderDetailByIdController(req: Request, res: Response) {
  const { id } = req.params as SalesOrderDetailParams;

  try {
    const detail = await getSalesOrderDetailById(id);

    res.status(200).json({
      success: true,
      message: "Detalle de orden obtenido exitosamente",
      data: detail,
    });
  }
  catch (error) {
    if (error instanceof SalesOrderDetailError) {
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
 * Controlador para obtener todos los detalles de una orden específica
 */
export async function getSalesOrderDetailsByOrderIdController(req: Request, res: Response) {
  const { orderId } = req.params;

  try {
    const details = await getSalesOrderDetailsByOrderId(orderId);

    res.status(200).json({
      success: true,
      message: "Detalles de la orden obtenidos exitosamente",
      data: details,
    });
  }
  catch (error) {
    if (error instanceof SalesOrderDetailError) {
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
 * Controlador para actualizar un detalle de orden
 */
export async function updateSalesOrderDetailController(req: Request, res: Response) {
  const { id } = req.params as SalesOrderDetailParams;
  const data = req.body as UpdateSalesOrderDetailInput;

  try {
    const detail = await updateSalesOrderDetail(id, data);

    res.status(200).json({
      success: true,
      message: "Detalle de orden actualizado exitosamente",
      data: detail,
    });
  }
  catch (error) {
    if (error instanceof SalesOrderDetailError) {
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
 * Controlador para eliminar un detalle de orden
 */
export async function deleteSalesOrderDetailController(req: Request, res: Response) {
  const { id } = req.params as SalesOrderDetailParams;

  try {
    await deleteSalesOrderDetail(id);

    res.status(200).json({
      success: true,
      message: "Detalle de orden eliminado exitosamente",
      data: null,
    });
  }
  catch (error) {
    if (error instanceof SalesOrderDetailError) {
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
