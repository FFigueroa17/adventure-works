import { and, count, desc, eq, ilike } from "drizzle-orm";

import type { Inventory, Product } from "../db/schema.ts";
import type { CreateInventoryInput, CreateProductWithInventoryInput, InventoryQueryParams, StockOperationInput, UpdateInventoryInput } from "../schemas/inventory.schema.ts";

import { db } from "../db/connection.ts";
import { inventory, products } from "../db/schema.ts";
import { createProduct, ProductError } from "./product.service.ts";

/**
 * Error personalizado para operaciones de inventario
 */
export class InventoryError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "InventoryError";
    this.status = status;
  }
}

/**
 * Crea un nuevo registro de inventario
 * @param data - Datos del inventario a crear
 * @returns El registro de inventario creado
 */
export async function createInventory(data: CreateInventoryInput): Promise<Inventory> {
  try {
    // Verificar que el producto existe
    const [product] = await db
      .select()
      .from(products)
      .where(eq(products.id, data.productId))
      .limit(1);

    if (!product) {
      throw new InventoryError("Producto no encontrado", 404);
    }

    // Verificar si ya existe inventario para este producto
    const existingInventory = await db
      .select()
      .from(inventory)
      .where(eq(inventory.productId, data.productId))
      .limit(1);

    if (existingInventory.length > 0) {
      throw new InventoryError("Ya existe un registro de inventario para este producto", 409);
    }

    const [newInventory] = await db
      .insert(inventory)
      .values({
        productId: data.productId,
        quantity: data.quantity,
        location: data.location,
      })
      .returning();

    return newInventory;
  }
  catch (error) {
    if (error instanceof InventoryError) {
      throw error;
    }
    throw new InventoryError("Error al crear el registro de inventario", 500);
  }
}

/**
 * Obtiene todos los registros de inventario con paginación y filtros
 * @param query - Parámetros de consulta (paginación, búsqueda, filtro por producto)
 * @returns Lista paginada de registros de inventario
 */
export async function getAllInventory(query: InventoryQueryParams) {
  const { page, limit, search, productId } = query;
  const offset = (page - 1) * limit;

  try {
    // Construir condiciones de búsqueda
    const whereConditions = [];

    if (search) {
      whereConditions.push(
        ilike(products.name, `%${search}%`),
      );
    }

    if (productId) {
      whereConditions.push(eq(inventory.productId, productId));
    }

    const whereClause = whereConditions.length > 0
      ? and(...whereConditions)
      : undefined;

    // Obtener inventario con información del producto
    const inventoryList = await db
      .select({
        id: inventory.id,
        productId: inventory.productId,
        quantity: inventory.quantity,
        location: inventory.location,
        createdAt: inventory.createdAt,
        updatedAt: inventory.updatedAt,
        product: {
          id: products.id,
          sku: products.sku,
          name: products.name,
          price: products.price,
          isActive: products.isActive,
        },
      })
      .from(inventory)
      .innerJoin(products, eq(inventory.productId, products.id))
      .where(whereClause)
      .orderBy(desc(inventory.createdAt))
      .limit(limit)
      .offset(offset);

    // Obtener total de registros para paginación
    const [totalResult] = await db
      .select({ count: count() })
      .from(inventory)
      .innerJoin(products, eq(inventory.productId, products.id))
      .where(whereClause);

    const total = totalResult.count;
    const totalPages = Math.ceil(total / limit);

    return {
      data: inventoryList,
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
    throw new InventoryError("Error al obtener los registros de inventario", 500);
  }
}

/**
 * Obtiene un registro de inventario por su ID
 * @param id - ID del registro de inventario
 * @returns El registro de inventario encontrado
 */
export async function getInventoryById(id: string): Promise<Inventory> {
  try {
    const [inventoryRecord] = await db
      .select()
      .from(inventory)
      .where(eq(inventory.id, id))
      .limit(1);

    if (!inventoryRecord) {
      throw new InventoryError("Registro de inventario no encontrado", 404);
    }

    return inventoryRecord;
  }
  catch (error) {
    if (error instanceof InventoryError) {
      throw error;
    }
    throw new InventoryError("Error al obtener el registro de inventario", 500);
  }
}

/**
 * Obtiene el inventario de un producto específico
 * @param productId - ID del producto
 * @returns El registro de inventario del producto
 */
export async function getInventoryByProductId(productId: string): Promise<Inventory | null> {
  try {
    const [inventoryRecord] = await db
      .select()
      .from(inventory)
      .where(eq(inventory.productId, productId))
      .limit(1);

    return inventoryRecord || null;
  }
  catch {
    throw new InventoryError("Error al obtener el inventario del producto", 500);
  }
}

/**
 * Actualiza un registro de inventario existente
 * @param id - ID del registro de inventario a actualizar
 * @param data - Datos a actualizar
 * @returns El registro de inventario actualizado
 */
export async function updateInventory(id: string, data: UpdateInventoryInput): Promise<Inventory> {
  try {
    // Verificar que el registro de inventario existe
    await getInventoryById(id);

    const [updatedInventory] = await db
      .update(inventory)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(inventory.id, id))
      .returning();

    return updatedInventory;
  }
  catch (error) {
    if (error instanceof InventoryError) {
      throw error;
    }
    throw new InventoryError("Error al actualizar el registro de inventario", 500);
  }
}

/**
 * Realiza una operación de stock (sumar o restar cantidad)
 * @param id - ID del registro de inventario
 * @param operation - Operación a realizar
 * @returns El registro de inventario actualizado
 */
export async function updateStock(id: string, operation: StockOperationInput): Promise<Inventory> {
  try {
    const inventoryRecord = await getInventoryById(id);

    let newQuantity = inventoryRecord.quantity;

    if (operation.operation === "add") {
      newQuantity += operation.quantity;
    }
    else {
      newQuantity -= operation.quantity;

      if (newQuantity < 0) {
        throw new InventoryError("No hay suficiente stock disponible", 400);
      }
    }

    const [updatedInventory] = await db
      .update(inventory)
      .set({
        quantity: newQuantity,
        updatedAt: new Date(),
      })
      .where(eq(inventory.id, id))
      .returning();

    return updatedInventory;
  }
  catch (error) {
    if (error instanceof InventoryError) {
      throw error;
    }
    throw new InventoryError("Error al actualizar el stock", 500);
  }
}

/**
 * Elimina un registro de inventario del sistema
 * @param id - ID del registro de inventario a eliminar
 */
export async function deleteInventory(id: string): Promise<void> {
  try {
    // Verificar que el registro de inventario existe
    await getInventoryById(id);

    await db
      .delete(inventory)
      .where(eq(inventory.id, id));
  }
  catch (error) {
    if (error instanceof InventoryError) {
      throw error;
    }
    throw new InventoryError("Error al eliminar el registro de inventario", 500);
  }
}

/**
 * Crea un producto con su inventario asociado
 * @param data - Datos del producto e inventario a crear
 * @returns El producto y el inventario creados
 */
export async function createProductWithInventory(data: CreateProductWithInventoryInput): Promise<{ product: Product; inventory: Inventory }> {
  try {
    // Crear el producto usando el servicio de productos (incluye validación de SKU duplicado)
    const newProduct = await createProduct({
      sku: data.sku,
      name: data.name,
      description: data.description,
      price: data.price,
      image: data.image,
      provider: data.provider,
      category: data.category,
      isActive: true,
    });

    // Crear el inventario con el ID del producto creado
    const [newInventory] = await db
      .insert(inventory)
      .values({
        productId: newProduct.id,
        quantity: data.quantity,
        location: data.location,
      })
      .returning();

    return {
      product: newProduct,
      inventory: newInventory,
    };
  }
  catch (error) {
    // Si es un error de producto, convertirlo a error de inventario con el mismo mensaje y status
    if (error instanceof ProductError) {
      throw new InventoryError(error.message, error.status);
    }
    if (error instanceof InventoryError) {
      throw error;
    }
    throw new InventoryError("Error al crear el producto con inventario", 500);
  }
}
