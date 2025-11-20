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
 * @swagger
 * /api/sales-order-headers:
 *   post:
 *     summary: Crear orden de venta
 *     description: Crea una nueva orden de venta en el sistema
 *     tags: [Órdenes de Venta]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - orderNumber
 *               - customerId
 *               - totalAmount
 *             properties:
 *               orderNumber:
 *                 type: string
 *                 maxLength: 40
 *                 example: "ORD-2024-001"
 *               customerId:
 *                 type: string
 *                 format: uuid
 *                 example: "550e8400-e29b-41d4-a716-446655440000"
 *               status:
 *                 type: string
 *                 enum: [NEW, PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED]
 *                 default: "NEW"
 *               totalAmount:
 *                 type: number
 *                 format: decimal
 *                 minimum: 0.01
 *                 multipleOf: 0.01
 *                 example: 299.99
 *     responses:
 *       201:
 *         description: Orden de venta creada exitosamente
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
 *                         orderNumber:
 *                           type: string
 *                         customerId:
 *                           type: string
 *                           format: uuid
 *                         status:
 *                           type: string
 *                           enum: [NEW, PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED]
 *                         totalAmount:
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
 * @swagger
 * /api/sales-order-headers/{id}/status:
 *   patch:
 *     summary: Cambiar estado de orden
 *     description: Actualiza el estado de una orden de venta existente
 *     tags: [Órdenes de Venta]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la orden de venta
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [NEW, PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED]
 *                 example: "CONFIRMED"
 *                 description: "Nuevo estado de la orden"
 *     responses:
 *       200:
 *         description: Estado de la orden actualizado exitosamente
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
 *                         status:
 *                           type: string
 *                         updatedAt:
 *                           type: string
 *                           format: date-time
 *       400:
 *         description: Estado inválido o transición no permitida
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
 *       404:
 *         description: Orden de venta no encontrada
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
