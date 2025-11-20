import { and, count, desc, eq, gte, ilike, lte, or } from "drizzle-orm";

import type { Dte } from "../db/schema.ts";
import type {
  CreateDteInput,
  DteQueryParams,
  UpdateDteInput,
} from "../schemas/dte.schema.ts";

import { db } from "../db/connection.ts";
import { dte, salesOrderHeader } from "../db/schema.ts";

/**
 * Error personalizado para operaciones de DTE
 */
export class DteError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "DteError";
    this.status = status;
  }
}

/**
 * Crea un nuevo DTE (Documento Tributario Electrónico)
 * @param data - Datos del DTE a crear
 * @returns El DTE creado
 */
export async function createDte(data: CreateDteInput): Promise<Dte> {
  try {
    // Verificar que la orden de venta existe
    const [order] = await db
      .select()
      .from(salesOrderHeader)
      .where(eq(salesOrderHeader.id, data.salesOrderId))
      .limit(1);

    if (!order) {
      throw new DteError("Orden de venta no encontrada", 404);
    }

    // Verificar si ya existe un DTE para esta orden de venta
    const existingDte = await db
      .select()
      .from(dte)
      .where(eq(dte.salesOrderId, data.salesOrderId))
      .limit(1);

    if (existingDte.length > 0) {
      throw new DteError("Ya existe un DTE para esta orden de venta", 409);
    }

    const [newDte] = await db
      .insert(dte)
      .values({
        customer: data.customer,
        customerEmail: data.customerEmail,
        customerAddress: data.customerAddress,
        customerDui: data.customerDui,
        customerPhone: data.customerPhone,
        customerNit: data.customerNit,
        payMethod: data.payMethod,
        docType: data.docType,
        numControl: data.numControl,
        seal: data.seal,
        salesOrderId: data.salesOrderId,
      })
      .returning();

    return newDte;
  }
  catch (error) {
    if (error instanceof DteError) {
      throw error;
    }
    throw new DteError("Error al crear el DTE", 500);
  }
}

/**
 * Obtiene todos los DTEs con paginación y filtros
 * @param query - Parámetros de consulta (paginación, búsqueda, filtros)
 * @returns Lista paginada de DTEs
 */
export async function getAllDtes(query: DteQueryParams) {
  const { page, limit, search, docType, payMethod, salesOrderId, startDate, endDate } = query;
  const offset = (page - 1) * limit;

  try {
    // Construir condiciones de búsqueda
    const whereConditions = [];

    if (search) {
      whereConditions.push(
        or(
          ilike(dte.customer, `%${search}%`),
          ilike(dte.customerEmail, `%${search}%`),
          ilike(dte.customerNit, `%${search}%`),
          ilike(dte.customerDui, `%${search}%`),
        ),
      );
    }

    if (docType) {
      whereConditions.push(eq(dte.docType, docType));
    }

    if (payMethod) {
      whereConditions.push(eq(dte.payMethod, payMethod));
    }

    if (salesOrderId) {
      whereConditions.push(eq(dte.salesOrderId, salesOrderId));
    }

    if (startDate) {
      whereConditions.push(gte(dte.createdAt, new Date(startDate)));
    }

    if (endDate) {
      whereConditions.push(lte(dte.createdAt, new Date(endDate)));
    }

    const whereClause = whereConditions.length > 0
      ? and(...whereConditions)
      : undefined;

    // Obtener DTEs con información de la orden de venta
    const dtesList = await db
      .select({
        id: dte.id,
        customer: dte.customer,
        customerEmail: dte.customerEmail,
        customerAddress: dte.customerAddress,
        customerDui: dte.customerDui,
        customerPhone: dte.customerPhone,
        customerNit: dte.customerNit,
        payMethod: dte.payMethod,
        docType: dte.docType,
        numControl: dte.numControl,
        seal: dte.seal,
        salesOrderId: dte.salesOrderId,
        createdAt: dte.createdAt,
        updatedAt: dte.updatedAt,
        salesOrder: {
          id: salesOrderHeader.id,
          orderNumber: salesOrderHeader.orderNumber,
          totalAmount: salesOrderHeader.totalAmount,
          status: salesOrderHeader.status,
        },
      })
      .from(dte)
      .innerJoin(salesOrderHeader, eq(dte.salesOrderId, salesOrderHeader.id))
      .where(whereClause)
      .orderBy(desc(dte.createdAt))
      .limit(limit)
      .offset(offset);

    // Obtener total de registros para paginación
    const [totalResult] = await db
      .select({ count: count() })
      .from(dte)
      .where(whereClause);

    const total = totalResult.count;
    const totalPages = Math.ceil(total / limit);

    return {
      data: dtesList,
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
    throw new DteError("Error al obtener los DTEs", 500);
  }
}

/**
 * Obtiene un DTE por su ID
 * @param id - ID del DTE
 * @returns El DTE encontrado con la información de la orden de venta
 */
export async function getDteById(id: string) {
  try {
    const [dteData] = await db
      .select({
        id: dte.id,
        customer: dte.customer,
        customerEmail: dte.customerEmail,
        customerAddress: dte.customerAddress,
        customerDui: dte.customerDui,
        customerPhone: dte.customerPhone,
        customerNit: dte.customerNit,
        payMethod: dte.payMethod,
        docType: dte.docType,
        numControl: dte.numControl,
        seal: dte.seal,
        salesOrderId: dte.salesOrderId,
        createdAt: dte.createdAt,
        updatedAt: dte.updatedAt,
        salesOrder: {
          id: salesOrderHeader.id,
          orderNumber: salesOrderHeader.orderNumber,
          totalAmount: salesOrderHeader.totalAmount,
          status: salesOrderHeader.status,
        },
      })
      .from(dte)
      .innerJoin(salesOrderHeader, eq(dte.salesOrderId, salesOrderHeader.id))
      .where(eq(dte.id, id))
      .limit(1);

    if (!dteData) {
      throw new DteError("DTE no encontrado", 404);
    }

    return dteData;
  }
  catch (error) {
    if (error instanceof DteError) {
      throw error;
    }
    throw new DteError("Error al obtener el DTE", 500);
  }
}

/**
 * Obtiene un DTE por el ID de la orden de venta
 * @param salesOrderId - ID de la orden de venta
 * @returns El DTE asociado a la orden de venta
 */
export async function getDteBySalesOrderId(salesOrderId: string) {
  try {
    const [dteData] = await db
      .select({
        id: dte.id,
        customer: dte.customer,
        customerEmail: dte.customerEmail,
        customerAddress: dte.customerAddress,
        customerDui: dte.customerDui,
        customerPhone: dte.customerPhone,
        customerNit: dte.customerNit,
        payMethod: dte.payMethod,
        docType: dte.docType,
        numControl: dte.numControl,
        seal: dte.seal,
        salesOrderId: dte.salesOrderId,
        createdAt: dte.createdAt,
        updatedAt: dte.updatedAt,
        salesOrder: {
          id: salesOrderHeader.id,
          orderNumber: salesOrderHeader.orderNumber,
          totalAmount: salesOrderHeader.totalAmount,
          status: salesOrderHeader.status,
        },
      })
      .from(dte)
      .innerJoin(salesOrderHeader, eq(dte.salesOrderId, salesOrderHeader.id))
      .where(eq(dte.salesOrderId, salesOrderId))
      .limit(1);

    if (!dteData) {
      throw new DteError("DTE no encontrado para esta orden de venta", 404);
    }

    return dteData;
  }
  catch (error) {
    if (error instanceof DteError) {
      throw error;
    }
    throw new DteError("Error al obtener el DTE", 500);
  }
}

/**
 * Actualiza un DTE existente
 * @param id - ID del DTE a actualizar
 * @param data - Datos a actualizar
 * @returns El DTE actualizado
 */
export async function updateDte(id: string, data: UpdateDteInput): Promise<Dte> {
  try {
    // Verificar que el DTE existe
    const existingDte = await getDteById(id);

    // Si se está cambiando la orden de venta, verificar que existe y que no tenga otro DTE asociado
    if (data.salesOrderId && data.salesOrderId !== existingDte.salesOrderId) {
      const [order] = await db
        .select()
        .from(salesOrderHeader)
        .where(eq(salesOrderHeader.id, data.salesOrderId))
        .limit(1);

      if (!order) {
        throw new DteError("Orden de venta no encontrada", 404);
      }

      const duplicateDte = await db
        .select()
        .from(dte)
        .where(eq(dte.salesOrderId, data.salesOrderId))
        .limit(1);

      if (duplicateDte.length > 0) {
        throw new DteError("Ya existe un DTE para esta orden de venta", 409);
      }
    }

    const [updatedDte] = await db
      .update(dte)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(dte.id, id))
      .returning();

    return updatedDte;
  }
  catch (error) {
    if (error instanceof DteError) {
      throw error;
    }
    throw new DteError("Error al actualizar el DTE", 500);
  }
}

/**
 * Elimina un DTE del sistema
 * @param id - ID del DTE a eliminar
 */
export async function deleteDte(id: string): Promise<void> {
  try {
    // Verificar que el DTE existe
    await getDteById(id);

    await db
      .delete(dte)
      .where(eq(dte.id, id));
  }
  catch (error) {
    if (error instanceof DteError) {
      throw error;
    }
    throw new DteError("Error al eliminar el DTE", 500);
  }
}
