import type { Request, Response } from "express";

import type {
  CreateInventoryInput,
  CreateProductWithInventoryInput,
  InventoryParams,
  InventoryQueryParams,
  StockOperationInput,
  UpdateInventoryInput,
} from "../schemas/inventory.schema.ts";

import {
  createInventory,
  createProductWithInventory,
  deleteInventory,
  getAllInventory,
  getInventoryById,
  getInventoryByProductId,
  InventoryError,
  updateInventory,
  updateStock,
} from "../services/inventory.service.ts";

/**
 * @swagger
 * /api/inventory:
 *   post:
 *     summary: Crear registro de inventario
 *     description: Crea un nuevo registro de inventario para un producto
 *     tags: [Inventario]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *               - quantity
 *             properties:
 *               productId:
 *                 type: string
 *                 format: uuid
 *                 example: "550e8400-e29b-41d4-a716-446655440000"
 *               quantity:
 *                 type: integer
 *                 minimum: 0
 *                 example: 100
 *               location:
 *                 type: string
 *                 nullable: true
 *                 example: "Almacén Principal"
 *     responses:
 *       201:
 *         description: Registro de inventario creado exitosamente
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
 *                         productId:
 *                           type: string
 *                           format: uuid
 *                         quantity:
 *                           type: integer
 *                         location:
 *                           type: string
 *                           nullable: true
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
 * @swagger
 * /api/inventory/product/{productId}:
 *   get:
 *     summary: Obtener inventario por producto
 *     description: Retorna el registro de inventario de un producto específico
 *     tags: [Inventario]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del producto
 *     responses:
 *       200:
 *         description: Inventario del producto obtenido exitosamente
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
 *                         productId:
 *                           type: string
 *                           format: uuid
 *                         quantity:
 *                           type: integer
 *                         location:
 *                           type: string
 *                           nullable: true
 *                         product:
 *                           type: object
 *                           properties:
 *                             id:
 *                               type: string
 *                               format: uuid
 *                             sku:
 *                               type: string
 *                             name:
 *                               type: string
 *                             price:
 *                               type: number
 *                             image:
 *                               type: string
 *                             provider:
 *                               type: string
 *                             category:
 *                               type: string
 *       401:
 *         description: No autorizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: No se encontró inventario para este producto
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
 * @swagger
 * /api/inventory/{id}/stock:
 *   patch:
 *     summary: Actualizar stock
 *     description: Aumenta o reduce la cantidad de stock de un producto
 *     tags: [Inventario]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del registro de inventario
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - operation
 *               - quantity
 *             properties:
 *               operation:
 *                 type: string
 *                 enum: [add, subtract]
 *                 example: "add"
 *                 description: "Operación a realizar: add para sumar, subtract para restar"
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *                 example: 50
 *                 description: "Cantidad a sumar o restar"
 *     responses:
 *       200:
 *         description: Stock actualizado exitosamente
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
 *                         productId:
 *                           type: string
 *                         quantity:
 *                           type: integer
 *                         location:
 *                           type: string
 *       400:
 *         description: Datos de entrada inválidos o stock insuficiente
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
 *         description: Registro de inventario no encontrado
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

/**
 * @swagger
 * /api/inventory/product-with-inventory:
 *   post:
 *     summary: Crear producto con inventario
 *     description: Crea un nuevo producto y su registro de inventario asociado en una sola operación
 *     tags: [Inventario]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - sku
 *               - name
 *               - price
 *               - image
 *               - provider
 *               - category
 *               - quantity
 *             properties:
 *               sku:
 *                 type: string
 *                 maxLength: 64
 *                 example: "PROD-001"
 *                 description: Código SKU único del producto
 *               name:
 *                 type: string
 *                 maxLength: 255
 *                 example: "Laptop HP"
 *                 description: Nombre del producto
 *               description:
 *                 type: string
 *                 nullable: true
 *                 example: "Laptop HP con procesador Intel Core i5"
 *                 description: Descripción del producto
 *               price:
 *                 type: number
 *                 minimum: 0.01
 *                 example: 799.99
 *                 description: Precio del producto
 *               image:
 *                 type: string
 *                 example: "https://example.com/laptop.jpg"
 *                 description: URL o ruta de la imagen del producto
 *               provider:
 *                 type: string
 *                 example: "Proveedor HP"
 *                 description: Proveedor del producto
 *               category:
 *                 type: string
 *                 example: "Electrónica"
 *                 description: Categoría del producto
 *               quantity:
 *                 type: integer
 *                 minimum: 0
 *                 example: 50
 *                 description: Cantidad inicial en inventario
 *               location:
 *                 type: string
 *                 nullable: true
 *                 example: "Almacén Principal"
 *                 description: Ubicación del inventario
 *     responses:
 *       201:
 *         description: Producto e inventario creados exitosamente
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
 *                         product:
 *                           type: object
 *                           properties:
 *                             id:
 *                               type: string
 *                               format: uuid
 *                             sku:
 *                               type: string
 *                             name:
 *                               type: string
 *                             description:
 *                               type: string
 *                               nullable: true
 *                             price:
 *                               type: string
 *                             image:
 *                               type: string
 *                             provider:
 *                               type: string
 *                             category:
 *                               type: string
 *                             isActive:
 *                               type: boolean
 *                             createdAt:
 *                               type: string
 *                               format: date-time
 *                             updatedAt:
 *                               type: string
 *                               format: date-time
 *                         inventory:
 *                           type: object
 *                           properties:
 *                             id:
 *                               type: string
 *                               format: uuid
 *                             productId:
 *                               type: string
 *                               format: uuid
 *                             quantity:
 *                               type: integer
 *                             location:
 *                               type: string
 *                               nullable: true
 *                             createdAt:
 *                               type: string
 *                               format: date-time
 *                             updatedAt:
 *                               type: string
 *                               format: date-time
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
 *       403:
 *         description: Sin permisos suficientes (requiere rol ADMIN)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Ya existe un producto con este SKU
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
export async function createProductWithInventoryController(req: Request, res: Response) {
  const data = req.body as CreateProductWithInventoryInput;

  try {
    const result = await createProductWithInventory(data);

    res.status(201).json({
      success: true,
      message: "Producto e inventario creados exitosamente",
      data: result,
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
