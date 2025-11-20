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
  getAllProductsWithInventory,
  getProductById,
  ProductError,
  updateProduct,
} from "../services/product.service.ts";

/**
 * @swagger
 * /api/products:
 *   post:
 *     summary: Crear un nuevo producto
 *     description: Crea un nuevo producto en el catálogo
 *     tags: [Productos]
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
 *             properties:
 *               sku:
 *                 type: string
 *                 maxLength: 64
 *                 example: "BIC-MTN-001"
 *               name:
 *                 type: string
 *                 maxLength: 255
 *                 example: "Bicicleta de Montaña"
 *               description:
 *                 type: string
 *                 nullable: true
 *                 example: "Bicicleta ideal para terrenos montañosos"
 *               price:
 *                 type: number
 *                 format: decimal
 *                 minimum: 0.01
 *                 multipleOf: 0.01
 *                 example: 299.99
 *               image:
 *                 type: string
 *                 example: "https://example.com/bike.jpg"
 *               provider:
 *                 type: string
 *                 example: "Proveedor XYZ"
 *               category:
 *                 type: string
 *                 example: "Bicicletas"
 *               isActive:
 *                 type: boolean
 *                 default: true
 *                 example: true
 *     responses:
 *       201:
 *         description: Producto creado exitosamente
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
 *                         sku:
 *                           type: string
 *                         name:
 *                           type: string
 *                         description:
 *                           type: string
 *                           nullable: true
 *                         price:
 *                           type: number
 *                         image:
 *                           type: string
 *                         provider:
 *                           type: string
 *                         category:
 *                           type: string
 *                         isActive:
 *                           type: boolean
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
 * @swagger
 * /api/products:
 *   get:
 *     summary: Obtener lista de productos
 *     description: Retorna una lista paginada de productos con filtros opcionales
 *     tags: [Productos]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Número de página
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Cantidad de elementos por página
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Término de búsqueda para filtrar productos
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *         description: Filtrar por productos activos/inactivos
 *     responses:
 *       200:
 *         description: Lista de productos obtenida exitosamente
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
 *                           sku:
 *                             type: string
 *                           name:
 *                             type: string
 *                           description:
 *                             type: string
 *                             nullable: true
 *                           price:
 *                             type: number
 *                           image:
 *                             type: string
 *                           provider:
 *                             type: string
 *                           category:
 *                             type: string
 *                           isActive:
 *                             type: boolean
 *                     pagination:
 *                       $ref: '#/components/schemas/PaginationInfo'
 *       400:
 *         description: Parámetros de consulta inválidos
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
 * @swagger
 * /api/products/with-inventory:
 *   get:
 *     summary: Obtener lista de productos con inventario
 *     description: Retorna una lista paginada de productos con sus datos de inventario (quantity y location)
 *     tags: [Productos]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Número de página
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Cantidad de elementos por página
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Término de búsqueda para filtrar productos
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *         description: Filtrar por productos activos/inactivos
 *     responses:
 *       200:
 *         description: Lista de productos con inventario obtenida exitosamente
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
 *                           sku:
 *                             type: string
 *                           name:
 *                             type: string
 *                           description:
 *                             type: string
 *                             nullable: true
 *                           price:
 *                             type: number
 *                           image:
 *                             type: string
 *                           provider:
 *                             type: string
 *                           category:
 *                             type: string
 *                           isActive:
 *                             type: boolean
 *                           quantity:
 *                             type: integer
 *                             description: Cantidad en inventario
 *                           location:
 *                             type: string
 *                             description: Ubicación del inventario
 *                     pagination:
 *                       $ref: '#/components/schemas/PaginationInfo'
 *       400:
 *         description: Parámetros de consulta inválidos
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
export async function getAllProductsWithInventoryController(req: Request, res: Response) {
  const query = req.query as unknown as ProductQueryParams;

  try {
    const result = await getAllProductsWithInventory(query);

    res.status(200).json({
      success: true,
      message: "Productos con inventario obtenidos exitosamente",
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
 * @swagger
 * /api/products/{id}:
 *   get:
 *     summary: Obtener producto por ID
 *     description: Retorna la información detallada de un producto específico
 *     tags: [Productos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único del producto
 *     responses:
 *       200:
 *         description: Producto obtenido exitosamente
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
 *                         sku:
 *                           type: string
 *                         name:
 *                           type: string
 *                         description:
 *                           type: string
 *                           nullable: true
 *                         price:
 *                           type: number
 *                         image:
 *                           type: string
 *                         provider:
 *                           type: string
 *                         category:
 *                           type: string
 *                         isActive:
 *                           type: boolean
 *                         createdAt:
 *                           type: string
 *                           format: date-time
 *                         updatedAt:
 *                           type: string
 *                           format: date-time
 *       404:
 *         description: Producto no encontrado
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
