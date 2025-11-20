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
 * Tipo para la respuesta del endpoint de validación DTE
 */
type DteValidationResponse = {
  customer: string;
  customerEmail: string;
  customerAddress: string;
  customerDui: string;
  customerPhone: string;
  customerNit: string;
  payMethod: string;
  num_control: string;
  seal: string;
};

/**
 * Función para validar el DTE con el endpoint externo
 * @param dteData - Datos del DTE a validar
 * @param dteData.customer - Nombre del cliente
 * @param dteData.customerEmail - Email del cliente
 * @param dteData.customerAddress - Dirección del cliente
 * @param dteData.customerDui - DUI del cliente
 * @param dteData.customerPhone - Teléfono del cliente
 * @param dteData.customerNit - NIT del cliente
 * @param dteData.payMethod - Método de pago
 * @param dteData.docType - Tipo de documento
 * @returns Respuesta del endpoint con num_control y seal
 */
async function validateDteWithExternalService(dteData: {
  customer?: string | null;
  customerEmail?: string | null;
  customerAddress?: string | null;
  customerDui?: string | null;
  customerPhone?: string | null;
  customerNit?: string | null;
  payMethod: string;
  docType?: string; // docType es opcional, no se envía al endpoint externo
}): Promise<{ status: number; data: DteValidationResponse }> {
  const MH_SIMULATOR_URL = process.env.MH_SIMULATOR_URL || "http://localhost:3001";

  try {
    // Preparar los datos para el endpoint (sin incluir docType)
    const payload = {
      customer: dteData.customer || "",
      customerEmail: dteData.customerEmail || "",
      customerAddress: dteData.customerAddress || "",
      customerDui: dteData.customerDui || "",
      customerPhone: dteData.customerPhone || "",
      customerNit: dteData.customerNit || "",
      payMethod: dteData.payMethod,
    };

    // Realizar la llamada HTTP al endpoint de validación
    const response = await fetch(`${MH_SIMULATOR_URL}/api/v1/dte`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    // Si la respuesta no es exitosa, lanzar error
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      
      // Construir mensaje de error detallado
      let errorMessage = "DTE validation failed";
      
      if (errorData.details) {
        // Si existe el campo details (con información de campos específicos)
        errorMessage = `DTE validation failed: ${errorData.details}`;
      } else if (errorData.message) {
        // Si solo existe el mensaje general
        errorMessage = `DTE validation failed: ${errorData.message}`;
      } else if (response.statusText) {
        // Fallback al statusText de HTTP
        errorMessage = `DTE validation failed: ${response.statusText}`;
      }
      
      throw new SalesError(errorMessage, response.status);
    }

    const data = await response.json();

    return {
      status: response.status,
      data: data as DteValidationResponse,
    };
  }
  catch (error) {
    // Si es un error de red o el servicio no está disponible
    if (error instanceof TypeError && error.message.includes("fetch")) {
      throw new SalesError(
        "Could not connect to DTE validation service. Please ensure the service is running.",
        503,
      );
    }

    // Re-lanzar errores de SalesError
    if (error instanceof SalesError) {
      throw error;
    }

    // Cualquier otro error
    throw new SalesError(
      `Unexpected error during DTE validation: ${error instanceof Error ? error.message : "Unknown error"}`,
      500,
    );
  }
}

/**
 * Procesa una nueva venta completa
 * Este método maneja todo el flujo de una venta:
 * 1. Valida que los productos existen
 * 2. Valida que hay suficiente inventario
 * 3. Prepara todos los datos para insertar
 * 4. Valida el DTE con el servicio externo (Paso 6)
 * 5. Si el DTE es válido (HTTP 200), guarda todos los registros en la base de datos
 * 6. Retorna la información de la venta creada
 * @param data - Datos de la venta
 * @param userId - ID del usuario que realiza la venta (obtenido del JWT)
 * @returns Información de la venta creada
 */
export async function processNewSale(data: NewSaleInput, userId: string) {
  try {
    // PASO 1: Validar que todos los productos existen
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

    // PASO 2: Validar que hay suficiente inventario para todos los productos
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

    // PASO 3: Preparar los datos para insertar (pero NO insertar todavía)
    const orderNumber = randomUUID(); // Generar un UUID como número de orden
    const orderDataToInsert = {
      orderNumber,
      customerId: userId, // ID del usuario del JWT
      totalAmount: data.totalAmount.toString(),
      // status usa el valor por defecto "NEW" del schema
    };

    // PASO 4: Preparar datos del DTE para validación
    const dteDataForValidation = {
      customer: data.customer,
      customerEmail: data.customerEmail,
      customerAddress: data.customerAddress,
      customerDui: data.customerDui,
      customerPhone: data.customerPhone,
      customerNit: data.customerNit,
      payMethod: data.payMethod,
      docType: data.docType,
    };

    // PASO 5: Validar el DTE con el servicio externo (PASO 6 del flujo)
    const dteValidationResult = await validateDteWithExternalService(dteDataForValidation);

    // Si la validación no fue exitosa (status diferente de 200), retornar error
    if (dteValidationResult.status !== 200) {
      throw new SalesError(
        "El DTE no fue validado por el servicio externo",
        dteValidationResult.status,
      );
    }

    // PASO 6: Si llegamos aquí, el DTE fue validado exitosamente
    // Ahora procedemos a guardar todos los datos en la base de datos

    // 6.1: Crear SALES_ORDER_HEADER
    const [newOrder] = await db
      .insert(salesOrderHeader)
      .values(orderDataToInsert)
      .returning();

    // 6.2: Preparar y guardar los detalles de la orden
    const orderDetailsToInsert = data.products.map(productItem => ({
      orderId: newOrder.id,
      productId: productItem.productId,
      quantity: productItem.quantity,
      unitPrice: productItem.unitPrice.toString(),
      lineTotal: (productItem.quantity * productItem.unitPrice).toString(),
    }));

    const insertedDetails = await db
      .insert(salesOrderDetail)
      .values(orderDetailsToInsert)
      .returning();

    // 6.3: Actualizar el inventario
    for (const update of inventoryUpdates) {
      await db
        .update(inventory)
        .set({
          quantity: update.newQuantity,
          updatedAt: new Date(),
        })
        .where(eq(inventory.id, update.inventoryId));
    }

    // 6.4: Crear el DTE con los datos recibidos del endpoint de validación
    const [newDte] = await db
      .insert(dte)
      .values({
        customer: dteValidationResult.data.customer,
        customerEmail: dteValidationResult.data.customerEmail,
        customerAddress: dteValidationResult.data.customerAddress,
        customerDui: dteValidationResult.data.customerDui,
        customerPhone: dteValidationResult.data.customerPhone,
        customerNit: dteValidationResult.data.customerNit,
        payMethod: dteValidationResult.data.payMethod as "CREDIT_CARD" | "TRANSFER" | "CASH",
        docType: data.docType,
        numControl: dteValidationResult.data.num_control,
        seal: dteValidationResult.data.seal,
        salesOrderId: newOrder.id,
      })
      .returning();

    // PASO 7: Retornar la información de la venta creada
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
    // Si es cualquier otro error, loguear detalles y lanzar un error más descriptivo
    console.error("Error al procesar la venta:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    throw new SalesError(`Error al procesar la venta: ${errorMessage}`, 500);
  }
}
