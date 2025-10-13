import { and, count, desc, eq, gte, ilike, lte } from "drizzle-orm";

import type { SalesOrderHeader } from "../db/schema.ts";
import type {
  ChangeStatusInput,
  CreateSalesOrderHeaderInput,
  SalesOrderHeaderQueryParams,
  UpdateSalesOrderHeaderInput,
} from "../schemas/sales-order-header.schema.ts";

import { db } from "../db/connection.ts";
import { salesOrderHeader, users } from "../db/schema.ts";

/**
 * Error personalizado para operaciones de órdenes de venta
 */
export class SalesOrderHeaderError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "SalesOrderHeaderError";
    this.status = status;
  }
}

/**
 * Crea una nueva orden de venta
 * @param data - Datos de la orden de venta a crear
 * @returns La orden de venta creada
 */
export async function createSalesOrderHeader(data: CreateSalesOrderHeaderInput): Promise<SalesOrderHeader> {
  try {
    // Verificar que el cliente existe
    const [customer] = await db
      .select()
      .from(users)
      .where(eq(users.id, data.customerId))
      .limit(1);

    if (!customer) {
      throw new SalesOrderHeaderError("Cliente no encontrado", 404);
    }

    // Verificar si ya existe una orden con el mismo número
    const existingOrder = await db
      .select()
      .from(salesOrderHeader)
      .where(eq(salesOrderHeader.orderNumber, data.orderNumber))
      .limit(1);

    if (existingOrder.length > 0) {
      throw new SalesOrderHeaderError("Ya existe una orden con este número", 409);
    }

    const [newOrder] = await db
      .insert(salesOrderHeader)
      .values({
        orderNumber: data.orderNumber,
        customerId: data.customerId,
        status: data.status,
        totalAmount: data.totalAmount.toString(),
      })
      .returning();

    return newOrder;
  }
  catch (error) {
    if (error instanceof SalesOrderHeaderError) {
      throw error;
    }
    throw new SalesOrderHeaderError("Error al crear la orden de venta", 500);
  }
}

/**
 * Obtiene todas las órdenes de venta con paginación y filtros
 * @param query - Parámetros de consulta (paginación, búsqueda, filtros)
 * @returns Lista paginada de órdenes de venta
 */
export async function getAllSalesOrderHeaders(query: SalesOrderHeaderQueryParams) {
  const { page, limit, search, status, customerId, startDate, endDate } = query;
  const offset = (page - 1) * limit;

  try {
    // Construir condiciones de búsqueda
    const whereConditions = [];

    if (search) {
      whereConditions.push(
        ilike(salesOrderHeader.orderNumber, `%${search}%`),
      );
    }

    if (status) {
      whereConditions.push(eq(salesOrderHeader.status, status));
    }

    if (customerId) {
      whereConditions.push(eq(salesOrderHeader.customerId, customerId));
    }

    if (startDate) {
      whereConditions.push(gte(salesOrderHeader.createdAt, new Date(startDate)));
    }

    if (endDate) {
      whereConditions.push(lte(salesOrderHeader.createdAt, new Date(endDate)));
    }

    const whereClause = whereConditions.length > 0
      ? and(...whereConditions)
      : undefined;

    // Obtener órdenes con información del cliente
    const ordersList = await db
      .select({
        id: salesOrderHeader.id,
        orderNumber: salesOrderHeader.orderNumber,
        customerId: salesOrderHeader.customerId,
        status: salesOrderHeader.status,
        totalAmount: salesOrderHeader.totalAmount,
        createdAt: salesOrderHeader.createdAt,
        updatedAt: salesOrderHeader.updatedAt,
        customer: {
          id: users.id,
          name: users.name,
          email: users.email,
        },
      })
      .from(salesOrderHeader)
      .innerJoin(users, eq(salesOrderHeader.customerId, users.id))
      .where(whereClause)
      .orderBy(desc(salesOrderHeader.createdAt))
      .limit(limit)
      .offset(offset);

    // Obtener total de registros para paginación
    const [totalResult] = await db
      .select({ count: count() })
      .from(salesOrderHeader)
      .where(whereClause);

    const total = totalResult.count;
    const totalPages = Math.ceil(total / limit);

    return {
      data: ordersList,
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
    throw new SalesOrderHeaderError("Error al obtener las órdenes de venta", 500);
  }
}

/**
 * Obtiene una orden de venta por su ID
 * @param id - ID de la orden de venta
 * @returns La orden de venta encontrada
 */
export async function getSalesOrderHeaderById(id: string): Promise<SalesOrderHeader> {
  try {
    const [order] = await db
      .select()
      .from(salesOrderHeader)
      .where(eq(salesOrderHeader.id, id))
      .limit(1);

    if (!order) {
      throw new SalesOrderHeaderError("Orden de venta no encontrada", 404);
    }

    return order;
  }
  catch (error) {
    if (error instanceof SalesOrderHeaderError) {
      throw error;
    }
    throw new SalesOrderHeaderError("Error al obtener la orden de venta", 500);
  }
}

/**
 * Actualiza una orden de venta existente
 * @param id - ID de la orden de venta a actualizar
 * @param data - Datos a actualizar
 * @returns La orden de venta actualizada
 */
export async function updateSalesOrderHeader(id: string, data: UpdateSalesOrderHeaderInput): Promise<SalesOrderHeader> {
  try {
    // Verificar que la orden existe
    const existingOrder = await getSalesOrderHeaderById(id);

    // Si se está cambiando el número de orden, verificar que no exista otra orden con ese número
    if (data.orderNumber && data.orderNumber !== existingOrder.orderNumber) {
      const duplicateOrder = await db
        .select()
        .from(salesOrderHeader)
        .where(eq(salesOrderHeader.orderNumber, data.orderNumber))
        .limit(1);

      if (duplicateOrder.length > 0) {
        throw new SalesOrderHeaderError("Ya existe una orden con este número", 409);
      }
    }

    // Si se está cambiando el cliente, verificar que existe
    if (data.customerId && data.customerId !== existingOrder.customerId) {
      const [customer] = await db
        .select()
        .from(users)
        .where(eq(users.id, data.customerId))
        .limit(1);

      if (!customer) {
        throw new SalesOrderHeaderError("Cliente no encontrado", 404);
      }
    }

    const [updatedOrder] = await db
      .update(salesOrderHeader)
      .set({
        ...data,
        totalAmount: data.totalAmount?.toString(),
        updatedAt: new Date(),
      })
      .where(eq(salesOrderHeader.id, id))
      .returning();

    return updatedOrder;
  }
  catch (error) {
    if (error instanceof SalesOrderHeaderError) {
      throw error;
    }
    throw new SalesOrderHeaderError("Error al actualizar la orden de venta", 500);
  }
}

/**
 * Cambia el estado de una orden de venta
 * @param id - ID de la orden de venta
 * @param data - Nuevo estado
 * @returns La orden de venta actualizada
 */
export async function changeOrderStatus(id: string, data: ChangeStatusInput): Promise<SalesOrderHeader> {
  try {
    // Verificar que la orden existe
    await getSalesOrderHeaderById(id);

    const [updatedOrder] = await db
      .update(salesOrderHeader)
      .set({
        status: data.status,
        updatedAt: new Date(),
      })
      .where(eq(salesOrderHeader.id, id))
      .returning();

    return updatedOrder;
  }
  catch (error) {
    if (error instanceof SalesOrderHeaderError) {
      throw error;
    }
    throw new SalesOrderHeaderError("Error al cambiar el estado de la orden", 500);
  }
}

/**
 * Elimina una orden de venta del sistema
 * @param id - ID de la orden de venta a eliminar
 */
export async function deleteSalesOrderHeader(id: string): Promise<void> {
  try {
    // Verificar que la orden existe
    await getSalesOrderHeaderById(id);

    await db
      .delete(salesOrderHeader)
      .where(eq(salesOrderHeader.id, id));
  }
  catch (error) {
    if (error instanceof SalesOrderHeaderError) {
      throw error;
    }
    throw new SalesOrderHeaderError("Error al eliminar la orden de venta", 500);
  }
}
