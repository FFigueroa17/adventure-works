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
 * @swagger
 * /api/sales-order-details:
 *   post:
 *     summary: Crear detalle de orden
 *     description: Crea un nuevo detalle de orden de venta para un producto específico
 *     tags: [Detalles de Órdenes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - orderId
 *               - productId
 *               - quantity
 *               - unitPrice
 *               - lineTotal
 *             properties:
 *               orderId:
 *                 type: string
 *                 format: uuid
 *                 example: "550e8400-e29b-41d4-a716-446655440000"
 *               productId:
 *                 type: string
 *                 format: uuid
 *                 example: "550e8400-e29b-41d4-a716-446655440001"
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *                 example: 2
 *               unitPrice:
 *                 type: number
 *                 format: decimal
 *                 minimum: 0.01
 *                 multipleOf: 0.01
 *                 example: 149.99
 *               lineTotal:
 *                 type: number
 *                 format: decimal
 *                 minimum: 0.01
 *                 multipleOf: 0.01
 *                 example: 299.98
 *                 description: "Total de la línea (quantity * unitPrice)"
 *     responses:
 *       201:
 *         description: Detalle de orden creado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                           format: uuid
 *                         orderId:
 *                           type: string
 *                           format: uuid
 *                         productId:
 *                           type: string
 *                           format: uuid
 *                         quantity:
 *                           type: integer
 *                         unitPrice:
 *                           type: number
 *                         lineTotal:
 *                           type: number
 *                         createdAt:
 *                           type: string
 *                           format: date-time
 *                         updatedAt:
 *                           type: string
 *                           format: date-time
 *       400:
 *         description: Datos de entrada inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: No autorizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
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
 * @swagger
 * /api/sales-order-details/order/{orderId}:
 *   get:
 *     summary: Obtener detalles por orden
 *     description: Retorna todos los detalles de productos de una orden específica
 *     tags: [Detalles de Órdenes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la orden de venta
 *     responses:
 *       200:
 *         description: Detalles de la orden obtenidos exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                             format: uuid
 *                           orderId:
 *                             type: string
 *                             format: uuid
 *                           productId:
 *                             type: string
 *                             format: uuid
 *                           quantity:
 *                             type: integer
 *                           unitPrice:
 *                             type: number
 *                           lineTotal:
 *                             type: number
 *                           product:
 *                             type: object
 *                             properties:
 *                               id:
 *                                 type: string
 *                                 format: uuid
 *                               sku:
 *                                 type: string
 *                               name:
 *                                 type: string
 *                               price:
 *                                 type: number
 *       401:
 *         description: No autorizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Orden no encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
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
