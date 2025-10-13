import type { Request, Response } from "express";

import type {
  ChangeStatusInput,
  CreateSalesOrderHeaderInput,
  SalesOrderHeaderParams,
  SalesOrderHeaderQueryParams,
  UpdateSalesOrderHeaderInput,
} from "../schemas/sales-order-header.schema.ts";

import {
  changeOrderStatus,
  createSalesOrderHeader,
  deleteSalesOrderHeader,
  getAllSalesOrderHeaders,
  getSalesOrderHeaderById,
  SalesOrderHeaderError,
  updateSalesOrderHeader,
} from "../services/sales-order-header.service.ts";

/**
 * Controlador para crear una nueva orden de venta
 */
export async function createSalesOrderHeaderController(req: Request, res: Response) {
  const data = req.body as CreateSalesOrderHeaderInput;

  try {
    const order = await createSalesOrderHeader(data);

    res.status(201).json({
      success: true,
      message: "Orden de venta creada exitosamente",
      data: order,
    });
  }
  catch (error) {
    if (error instanceof SalesOrderHeaderError) {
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
 * Controlador para obtener todas las órdenes de venta con paginación
 */
export async function getAllSalesOrderHeadersController(req: Request, res: Response) {
  const query = req.query as unknown as SalesOrderHeaderQueryParams;

  try {
    const result = await getAllSalesOrderHeaders(query);

    res.status(200).json({
      success: true,
      message: "Órdenes de venta obtenidas exitosamente",
      data: result.data,
      pagination: result.pagination,
    });
  }
  catch (error) {
    if (error instanceof SalesOrderHeaderError) {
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
 * Controlador para obtener una orden de venta por ID
 */
export async function getSalesOrderHeaderByIdController(req: Request, res: Response) {
  const { id } = req.params as SalesOrderHeaderParams;

  try {
    const order = await getSalesOrderHeaderById(id);

    res.status(200).json({
      success: true,
      message: "Orden de venta obtenida exitosamente",
      data: order,
    });
  }
  catch (error) {
    if (error instanceof SalesOrderHeaderError) {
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
 * Controlador para actualizar una orden de venta
 */
export async function updateSalesOrderHeaderController(req: Request, res: Response) {
  const { id } = req.params as SalesOrderHeaderParams;
  const data = req.body as UpdateSalesOrderHeaderInput;

  try {
    const order = await updateSalesOrderHeader(id, data);

    res.status(200).json({
      success: true,
      message: "Orden de venta actualizada exitosamente",
      data: order,
    });
  }
  catch (error) {
    if (error instanceof SalesOrderHeaderError) {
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
 * Controlador para cambiar el estado de una orden de venta
 */
export async function changeOrderStatusController(req: Request, res: Response) {
  const { id } = req.params as SalesOrderHeaderParams;
  const data = req.body as ChangeStatusInput;

  try {
    const order = await changeOrderStatus(id, data);

    res.status(200).json({
      success: true,
      message: "Estado de la orden actualizado exitosamente",
      data: order,
    });
  }
  catch (error) {
    if (error instanceof SalesOrderHeaderError) {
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
 * Controlador para eliminar una orden de venta
 */
export async function deleteSalesOrderHeaderController(req: Request, res: Response) {
  const { id } = req.params as SalesOrderHeaderParams;

  try {
    await deleteSalesOrderHeader(id);

    res.status(200).json({
      success: true,
      message: "Orden de venta eliminada exitosamente",
      data: null,
    });
  }
  catch (error) {
    if (error instanceof SalesOrderHeaderError) {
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
