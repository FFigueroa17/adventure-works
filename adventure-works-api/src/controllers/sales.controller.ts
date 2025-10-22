import type { Request, Response } from "express";

import type { NewSaleInput } from "../schemas/sales.schema.ts";

import { processNewSale, SalesError } from "../services/sales.service.ts";

/**
 * @swagger
 * /api/sales/newSale:
 *   post:
 *     summary: Registrar una nueva venta
 *     description: Procesa una nueva venta completa, creando la orden, actualizando inventario y generando el DTE
 *     tags: [Ventas]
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
 *               - totalAmount
 *               - products
 *             properties:
 *               customer:
 *                 type: string
 *                 nullable: true
 *                 example: "Juan Pérez"
 *               customerEmail:
 *                 type: string
 *                 format: email
 *                 nullable: true
 *                 example: "juan.perez@example.com"
 *               customerAddress:
 *                 type: string
 *                 nullable: true
 *                 example: "Calle Principal #123"
 *               customerDui:
 *                 type: string
 *                 nullable: true
 *                 example: "12345678-9"
 *               customerPhone:
 *                 type: string
 *                 nullable: true
 *                 example: "+503 7123-4567"
 *               customerNit:
 *                 type: string
 *                 nullable: true
 *                 example: "0614-123456-001-1"
 *               payMethod:
 *                 type: string
 *                 enum: [CREDIT_CARD, TRANSFER, CASH]
 *                 example: "CASH"
 *               docType:
 *                 type: string
 *                 enum: [BILL, TAX_CREDIT]
 *                 example: "BILL"
 *               totalAmount:
 *                 type: number
 *                 format: decimal
 *                 example: 150.50
 *               products:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - productId
 *                     - quantity
 *                     - unitPrice
 *                   properties:
 *                     productId:
 *                       type: string
 *                       format: uuid
 *                       example: "550e8400-e29b-41d4-a716-446655440000"
 *                     quantity:
 *                       type: integer
 *                       minimum: 1
 *                       example: 2
 *                     unitPrice:
 *                       type: number
 *                       format: decimal
 *                       example: 75.25
 *     responses:
 *       201:
 *         description: Venta registrada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Venta registrada exitosamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     order:
 *                       type: object
 *                       description: Información de la orden de venta creada
 *                     details:
 *                       type: array
 *                       description: Detalles de la orden de venta
 *                     dte:
 *                       type: object
 *                       description: Documento tributario electrónico generado
 *       400:
 *         description: Error en los datos de entrada o inventario insuficiente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "No hay suficientes productos en inventario"
 *                 data:
 *                   type: null
 *       401:
 *         description: No autorizado - Token inválido o ausente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Token de autorización requerido"
 *                 data:
 *                   type: null
 *       404:
 *         description: Producto no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "El producto con ID xxx no existe"
 *                 data:
 *                   type: null
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Error interno del servidor"
 *                 data:
 *                   type: null
 */
export async function newSaleController(req: Request, res: Response) {
  const data = req.body as NewSaleInput;

  try {
    // Obtener el ID del usuario del token JWT (añadido por el middleware authenticateToken)
    const userId = (req as any).user.id;

    // Procesar la venta
    const result = await processNewSale(data, userId);

    res.status(201).json({
      success: true,
      message: result.message,
      data: result.data,
    });
  }
  catch (error) {
    if (error instanceof SalesError) {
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
