import type { Request, Response } from "express";

import type {
  CreateDteInput,
  DteParams,
  DteQueryParams,
  UpdateDteInput,
} from "../schemas/dte.schema.ts";

import {
  createDte,
  deleteDte,
  DteError,
  getAllDtes,
  getDteById,
  getDteBySalesOrderId,
  updateDte,
} from "../services/dte.service.ts";

/**
 * @swagger
 * /api/dtes:
 *   post:
 *     summary: Crear DTE
 *     description: Crea un nuevo Documento Tributario Electrónico (DTE) asociado a una orden de venta
 *     tags: [DTEs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - payMethod
 *               - docType
 *               - salesOrderId
 *             properties:
 *               customer:
 *                 type: string
 *                 example: "Juan Pérez"
 *               customerEmail:
 *                 type: string
 *                 format: email
 *                 example: "juan.perez@example.com"
 *               customerAddress:
 *                 type: string
 *                 example: "Col. San Benito, San Salvador"
 *               customerDui:
 *                 type: string
 *                 example: "12345678-9"
 *               customerPhone:
 *                 type: string
 *                 example: "2222-3333"
 *               customerNit:
 *                 type: string
 *                 example: "1234-567890-123-4"
 *               payMethod:
 *                 type: string
 *                 enum: [CREDIT_CARD, TRANSFER, CASH]
 *                 example: "CASH"
 *               docType:
 *                 type: string
 *                 enum: [BILL, TAX_CREDIT]
 *                 example: "TAX_CREDIT"
 *               salesOrderId:
 *                 type: string
 *                 format: uuid
 *                 example: "550e8400-e29b-41d4-a716-446655440000"
 *     responses:
 *       201:
 *         description: DTE creado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: No autorizado
 *       404:
 *         description: Orden de venta no encontrada
 *       409:
 *         description: Ya existe un DTE para esta orden de venta
 *       500:
 *         description: Error interno del servidor
 */
export async function createDteController(req: Request, res: Response) {
  const data = req.body as CreateDteInput;

  try {
    const newDte = await createDte(data);

    res.status(201).json({
      success: true,
      message: "DTE creado exitosamente",
      data: newDte,
    });
  }
  catch (error) {
    if (error instanceof DteError) {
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
 * Controlador para obtener todos los DTEs con paginación y filtros
 */
export async function getAllDtesController(req: Request, res: Response) {
  const query = req.query as unknown as DteQueryParams;

  try {
    const result = await getAllDtes(query);

    res.status(200).json({
      success: true,
      message: "DTEs obtenidos exitosamente",
      data: result.data,
      pagination: result.pagination,
    });
  }
  catch (error) {
    if (error instanceof DteError) {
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
 * Controlador para obtener un DTE por ID
 */
export async function getDteByIdController(req: Request, res: Response) {
  const { id } = req.params as DteParams;

  try {
    const dteData = await getDteById(id);

    res.status(200).json({
      success: true,
      message: "DTE obtenido exitosamente",
      data: dteData,
    });
  }
  catch (error) {
    if (error instanceof DteError) {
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
 * /api/dtes/by-order/{salesOrderId}:
 *   get:
 *     summary: Obtener DTE por orden de venta
 *     description: Obtiene el DTE asociado a una orden de venta específica
 *     tags: [DTEs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: salesOrderId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID de la orden de venta
 *     responses:
 *       200:
 *         description: DTE obtenido exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       401:
 *         description: No autorizado
 *       404:
 *         description: DTE no encontrado para esta orden de venta
 *       500:
 *         description: Error interno del servidor
 */
export async function getDteBySalesOrderIdController(req: Request, res: Response) {
  const { salesOrderId } = req.params;

  try {
    const dteData = await getDteBySalesOrderId(salesOrderId);

    res.status(200).json({
      success: true,
      message: "DTE obtenido exitosamente",
      data: dteData,
    });
  }
  catch (error) {
    if (error instanceof DteError) {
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
 * Controlador para actualizar un DTE
 */
export async function updateDteController(req: Request, res: Response) {
  const { id } = req.params as DteParams;
  const data = req.body as UpdateDteInput;

  try {
    const updatedDte = await updateDte(id, data);

    res.status(200).json({
      success: true,
      message: "DTE actualizado exitosamente",
      data: updatedDte,
    });
  }
  catch (error) {
    if (error instanceof DteError) {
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
 * Controlador para eliminar un DTE
 */
export async function deleteDteController(req: Request, res: Response) {
  const { id } = req.params as DteParams;

  try {
    await deleteDte(id);

    res.status(200).json({
      success: true,
      message: "DTE eliminado exitosamente",
      data: null,
    });
  }
  catch (error) {
    if (error instanceof DteError) {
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
