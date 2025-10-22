import { eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";

import type { NewSaleInput } from "../schemas/sales.schema.ts";

import { db } from "../db/connection.ts";
import { dte, inventory, products, salesOrderDetail, salesOrderHeader } from "../db/schema.ts";

/**
 * Error personalizado para operaciones de ventas
 */
export class SalesError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "SalesError";
    this.status = status;
  }
}

/**
 * Procesa una nueva venta completa
 * Este método maneja todo el flujo de una venta:
 * 1. Valida que los productos existen
 * 2. Crea la orden de venta (SALES_ORDER_HEADER)
 * 3. Crea los detalles de la orden (SALES_ORDER_DETAIL)
 * 4. Actualiza el inventario
 * 5. Crea el documento tributario (DTE)
 * @param data - Datos de la venta
 * @param userId - ID del usuario que realiza la venta (obtenido del JWT)
 * @returns Información de la venta creada
 */
export async function processNewSale(data: NewSaleInput, userId: string) {
  try {
    // PASO 1: Validar que todos los productos existen
    const productIds = data.products.map(p => p.productId);
    const existingProducts = await db
      .select()
      .from(products)
      .where(eq(products.id, productIds[0])); // Obtener los productos

    // Verificar que cada producto del request existe en la base de datos
    for (const productItem of data.products) {
      const [product] = await db
        .select()
        .from(products)
        .where(eq(products.id, productItem.productId))
        .limit(1);

      if (!product) {
        throw new SalesError(`El producto con ID ${productItem.productId} no existe`, 404);
      }
    }

    // PASO 2: Crear SALES_ORDER_HEADER
    const orderNumber = randomUUID(); // Generar un UUID como número de orden
    const [newOrder] = await db
      .insert(salesOrderHeader)
      .values({
        orderNumber,
        customerId: userId, // ID del usuario del JWT
        totalAmount: data.totalAmount.toString(),
        // status usa el valor por defecto "NEW" del schema
      })
      .returning();

    // PASO 3: Preparar los detalles de la orden (aún no se guardan)
    const orderDetailsToInsert = data.products.map(productItem => ({
      orderId: newOrder.id,
      productId: productItem.productId,
      quantity: productItem.quantity,
      unitPrice: productItem.unitPrice.toString(),
      lineTotal: (productItem.quantity * productItem.unitPrice).toString(),
    }));

    // PASO 4: Validar que hay suficiente inventario para todos los productos
    const inventoryUpdates: Array<{ inventoryId: string; productId: string; newQuantity: number }> = [];
    for (const productItem of data.products) {
      // Buscar el inventario del producto
      const [inventoryRecord] = await db
        .select()
        .from(inventory)
        .where(eq(inventory.productId, productItem.productId))
        .limit(1);

      if (!inventoryRecord) {
        throw new SalesError(
          `No existe registro de inventario para el producto ${productItem.productId}`,
          400,
        );
      }

      // Calcular la nueva cantidad
      const newQuantity = inventoryRecord.quantity - productItem.quantity;

      // Validar que no sea negativo
      if (newQuantity < 0) {
        throw new SalesError(
          `No hay suficientes productos en inventario. Disponible: ${inventoryRecord.quantity}, Solicitado: ${productItem.quantity}`,
          400,
        );
      }

      // Guardar la información para actualizar después
      inventoryUpdates.push({
        inventoryId: inventoryRecord.id,
        productId: productItem.productId,
        newQuantity,
      });
    }

    // Si llegamos aquí, todos los productos tienen suficiente inventario
    // Ahora actualizamos el inventario
    for (const update of inventoryUpdates) {
      await db
        .update(inventory)
        .set({
          quantity: update.newQuantity,
          updatedAt: new Date(),
        })
        .where(eq(inventory.id, update.inventoryId));
    }

    // Ahora sí guardamos los detalles de la orden
    const insertedDetails = await db
      .insert(salesOrderDetail)
      .values(orderDetailsToInsert)
      .returning();

    // PASO 5: Crear el DTE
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
        salesOrderId: newOrder.id,
      })
      .returning();

    // PASO 6: Plantilla para generación y envío de PDF
    // TODO: Implementar generación de PDF con la información del DTE
    // TODO: Enviar PDF al endpoint correspondiente
    // TODO: Retornar la respuesta del endpoint de envío
    // Por ahora, retornamos la información de la venta creada
    return {
      message: "Venta registrada exitosamente",
      data: {
        order: newOrder,
        details: insertedDetails,
        dte: newDte,
      },
    };
  }
  catch (error) {
    if (error instanceof SalesError) {
      throw error;
    }
    // Si es cualquier otro error, lanzar un error genérico
    console.error("Error al procesar la venta:", error);
    throw new SalesError("Error al procesar la venta", 500);
  }
}
