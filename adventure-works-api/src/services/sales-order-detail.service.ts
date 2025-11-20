import { and, count, desc, eq } from "drizzle-orm";

import type { SalesOrderDetail } from "../db/schema.ts";
import type {
  CreateMultipleSalesOrderDetailsInput,
  CreateSalesOrderDetailInput,
  SalesOrderDetailQueryParams,
  UpdateSalesOrderDetailInput,
} from "../schemas/sales-order-detail.schema.ts";

import { db } from "../db/connection.ts";
import { products, salesOrderDetail, salesOrderHeader } from "../db/schema.ts";

/**
 * Error personalizado para operaciones de detalles de orden de venta
 */
export class SalesOrderDetailError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "SalesOrderDetailError";
    this.status = status;
  }
}

/**
 * Crea un nuevo detalle de orden de venta
 * @param data - Datos del detalle de orden a crear
 * @returns El detalle de orden creado
 */
export async function createSalesOrderDetail(data: CreateSalesOrderDetailInput): Promise<SalesOrderDetail> {
  try {
    // Verificar que la orden existe
    const [order] = await db
      .select()
      .from(salesOrderHeader)
      .where(eq(salesOrderHeader.id, data.orderId))
      .limit(1);

    if (!order) {
      throw new SalesOrderDetailError("Orden de venta no encontrada", 404);
    }

    // Verificar que el producto existe
    const [product] = await db
      .select()
      .from(products)
      .where(eq(products.id, data.productId))
      .limit(1);

    if (!product) {
      throw new SalesOrderDetailError("Producto no encontrado", 404);
    }

    // Verificar que no existe ya un detalle para este producto en esta orden
    const existingDetail = await db
      .select()
      .from(salesOrderDetail)
      .where(
        and(
          eq(salesOrderDetail.orderId, data.orderId),
          eq(salesOrderDetail.productId, data.productId),
        ),
      )
      .limit(1);

    if (existingDetail.length > 0) {
      throw new SalesOrderDetailError("Ya existe un detalle para este producto en esta orden", 409);
    }

    const [newDetail] = await db
      .insert(salesOrderDetail)
      .values({
        orderId: data.orderId,
        productId: data.productId,
        quantity: data.quantity,
        unitPrice: data.unitPrice.toString(),
        lineTotal: data.lineTotal.toString(),
      })
      .returning();

    return newDetail;
  }
  catch (error) {
    if (error instanceof SalesOrderDetailError) {
      throw error;
    }
    throw new SalesOrderDetailError("Error al crear el detalle de orden", 500);
  }
}

/**
 * Crea múltiples detalles de orden de venta
 * @param data - Datos de los detalles de orden a crear
 * @returns Los detalles de orden creados
 */
export async function createMultipleSalesOrderDetails(data: CreateMultipleSalesOrderDetailsInput): Promise<SalesOrderDetail[]> {
  try {
    // Verificar que la orden existe
    const [order] = await db
      .select()
      .from(salesOrderHeader)
      .where(eq(salesOrderHeader.id, data.orderId))
      .limit(1);

    if (!order) {
      throw new SalesOrderDetailError("Orden de venta no encontrada", 404);
    }

    // Verificar que todos los productos existen
    const productIds = data.items.map(item => item.productId);
    const existingProducts = await db
      .select()
      .from(products)
      .where(eq(products.id, productIds[0])); // Esto necesita ser mejorado para múltiples IDs

    if (existingProducts.length !== productIds.length) {
      throw new SalesOrderDetailError("Uno o más productos no existen", 404);
    }

    // Calcular el total de línea para cada item
    const itemsWithTotals = data.items.map(item => ({
      orderId: data.orderId,
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: item.unitPrice.toString(),
      lineTotal: (item.quantity * item.unitPrice).toString(),
    }));

    const newDetails = await db
      .insert(salesOrderDetail)
      .values(itemsWithTotals)
      .returning();

    return newDetails;
  }
  catch (error) {
    if (error instanceof SalesOrderDetailError) {
      throw error;
    }
    throw new SalesOrderDetailError("Error al crear los detalles de orden", 500);
  }
}

/**
 * Obtiene todos los detalles de orden de venta con paginación y filtros
 * @param query - Parámetros de consulta (paginación, filtros)
 * @returns Lista paginada de detalles de orden
 */
export async function getAllSalesOrderDetails(query: SalesOrderDetailQueryParams) {
  const { page, limit, orderId, productId } = query;
  const offset = (page - 1) * limit;

  try {
    // Construir condiciones de búsqueda
    const whereConditions = [];

    if (orderId) {
      whereConditions.push(eq(salesOrderDetail.orderId, orderId));
    }

    if (productId) {
      whereConditions.push(eq(salesOrderDetail.productId, productId));
    }

    const whereClause = whereConditions.length > 0
      ? and(...whereConditions)
      : undefined;

    // Obtener detalles con información de la orden y producto
    const detailsList = await db
      .select({
        id: salesOrderDetail.id,
        orderId: salesOrderDetail.orderId,
        productId: salesOrderDetail.productId,
        quantity: salesOrderDetail.quantity,
        unitPrice: salesOrderDetail.unitPrice,
        lineTotal: salesOrderDetail.lineTotal,
        createdAt: salesOrderDetail.createdAt,
        updatedAt: salesOrderDetail.updatedAt,
        order: {
          id: salesOrderHeader.id,
          orderNumber: salesOrderHeader.orderNumber,
          status: salesOrderHeader.status,
          totalAmount: salesOrderHeader.totalAmount,
        },
        product: {
          id: products.id,
          sku: products.sku,
          name: products.name,
          price: products.price,
        },
      })
      .from(salesOrderDetail)
      .innerJoin(salesOrderHeader, eq(salesOrderDetail.orderId, salesOrderHeader.id))
      .innerJoin(products, eq(salesOrderDetail.productId, products.id))
      .where(whereClause)
      .orderBy(desc(salesOrderDetail.createdAt))
      .limit(limit)
      .offset(offset);

    // Obtener total de registros para paginación
    const [totalResult] = await db
      .select({ count: count() })
      .from(salesOrderDetail)
      .where(whereClause);

    const total = totalResult.count;
    const totalPages = Math.ceil(total / limit);

    return {
      data: detailsList,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }
  catch {
    throw new SalesOrderDetailError("Error al obtener los detalles de orden", 500);
  }
}

/**
 * Obtiene un detalle de orden por su ID
 * @param id - ID del detalle de orden
 * @returns El detalle de orden encontrado
 */
export async function getSalesOrderDetailById(id: string): Promise<SalesOrderDetail> {
  try {
    const [detail] = await db
      .select()
      .from(salesOrderDetail)
      .where(eq(salesOrderDetail.id, id))
      .limit(1);

    if (!detail) {
      throw new SalesOrderDetailError("Detalle de orden no encontrado", 404);
    }

    return detail;
  }
  catch (error) {
    if (error instanceof SalesOrderDetailError) {
      throw error;
    }
    throw new SalesOrderDetailError("Error al obtener el detalle de orden", 500);
  }
}

/**
 * Obtiene todos los detalles de una orden específica
 * @param orderId - ID de la orden
 * @returns Lista de detalles de la orden
 */
export async function getSalesOrderDetailsByOrderId(orderId: string): Promise<SalesOrderDetail[]> {
  try {
    const details = await db
      .select()
      .from(salesOrderDetail)
      .where(eq(salesOrderDetail.orderId, orderId))
      .orderBy(desc(salesOrderDetail.createdAt));

    return details;
  }
  catch {
    throw new SalesOrderDetailError("Error al obtener los detalles de la orden", 500);
  }
}

/**
 * Actualiza un detalle de orden existente
 * @param id - ID del detalle de orden a actualizar
 * @param data - Datos a actualizar
 * @returns El detalle de orden actualizado
 */
export async function updateSalesOrderDetail(id: string, data: UpdateSalesOrderDetailInput): Promise<SalesOrderDetail> {
  try {
    // Verificar que el detalle existe
    const existingDetail = await getSalesOrderDetailById(id);

    // Si se está cambiando el producto, verificar que no exista otro detalle para este producto en esta orden
    if (data.productId && data.productId !== existingDetail.productId) {
      const duplicateDetail = await db
        .select()
        .from(salesOrderDetail)
        .where(
          and(
            eq(salesOrderDetail.orderId, existingDetail.orderId),
            eq(salesOrderDetail.productId, data.productId),
          ),
        )
        .limit(1);

      if (duplicateDetail.length > 0) {
        throw new SalesOrderDetailError("Ya existe un detalle para este producto en esta orden", 409);
      }

      // Verificar que el nuevo producto existe
      const [product] = await db
        .select()
        .from(products)
        .where(eq(products.id, data.productId))
        .limit(1);

      if (!product) {
        throw new SalesOrderDetailError("Producto no encontrado", 404);
      }
    }

    const [updatedDetail] = await db
      .update(salesOrderDetail)
      .set({
        ...data,
        unitPrice: data.unitPrice?.toString(),
        lineTotal: data.lineTotal?.toString(),
        updatedAt: new Date(),
      })
      .where(eq(salesOrderDetail.id, id))
      .returning();

    return updatedDetail;
  }
  catch (error) {
    if (error instanceof SalesOrderDetailError) {
      throw error;
    }
    throw new SalesOrderDetailError("Error al actualizar el detalle de orden", 500);
  }
}

/**
 * Elimina un detalle de orden del sistema
 * @param id - ID del detalle de orden a eliminar
 */
export async function deleteSalesOrderDetail(id: string): Promise<void> {
  try {
    // Verificar que el detalle existe
    await getSalesOrderDetailById(id);

    await db
      .delete(salesOrderDetail)
      .where(eq(salesOrderDetail.id, id));
  }
  catch (error) {
    if (error instanceof SalesOrderDetailError) {
      throw error;
    }
    throw new SalesOrderDetailError("Error al eliminar el detalle de orden", 500);
  }
}
