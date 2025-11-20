import { and, count, desc, eq, ilike } from "drizzle-orm";

import type { Product } from "../db/schema.ts";
import type { CreateProductInput, ProductQueryParams, UpdateProductInput } from "../schemas/product.schema.ts";

import { db } from "../db/connection.ts";
import { inventory, products } from "../db/schema.ts";
import { getInventoryByProductId } from "./inventory.service.ts";

/**
 * Error personalizado para operaciones de productos
 */
export class ProductError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "ProductError";
    this.status = status;
  }
}

/**
 * Crea un nuevo producto en el sistema
 * @param data - Datos del producto a crear
 * @returns El producto creado
 */
export async function createProduct(data: CreateProductInput): Promise<Product> {
  try {
    // Verificar si ya existe un producto con el mismo SKU
    const existingProduct = await db
      .select()
      .from(products)
      .where(eq(products.sku, data.sku))
      .limit(1);

    if (existingProduct.length > 0) {
      throw new ProductError("Ya existe un producto con este SKU", 409);
    }

    const [newProduct] = await db
      .insert(products)
      .values({
        sku: data.sku,
        name: data.name,
        description: data.description,
        price: data.price.toString(),
        image: data.image,
        provider: data.provider,
        category: data.category,
        isActive: data.isActive,
      })
      .returning();

    return newProduct;
  }
  catch (error) {
    if (error instanceof ProductError) {
      throw error;
    }
    throw new ProductError("Error al crear el producto", 500);
  }
}

/**
 * Obtiene todos los productos con paginación y filtros
 * @param query - Parámetros de consulta (paginación, búsqueda, estado)
 * @returns Lista paginada de productos
 */
export async function getAllProducts(query: ProductQueryParams) {
  const { page, limit, search, isActive } = query;
  const offset = (page - 1) * limit;

  try {
    // Construir condiciones de búsqueda
    const whereConditions = [];

    if (search) {
      whereConditions.push(
        ilike(products.name, `%${search}%`),
      );
    }

    if (isActive !== undefined) {
      whereConditions.push(eq(products.isActive, isActive));
    }

    const whereClause = whereConditions.length > 0
      ? and(...whereConditions)
      : undefined;

    // Obtener productos con paginación
    const productsList = await db
      .select()
      .from(products)
      .where(whereClause)
      .orderBy(desc(products.createdAt))
      .limit(limit)
      .offset(offset);

    // Obtener total de registros para paginación
    const [totalResult] = await db
      .select({ count: count() })
      .from(products)
      .where(whereClause);

    const total = totalResult.count;
    const totalPages = Math.ceil(total / limit);

    return {
      data: productsList,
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
    throw new ProductError("Error al obtener los productos", 500);
  }
}

/**
 * Obtiene un producto por su ID
 * @param id - ID del producto
 * @returns El producto encontrado
 */
export async function getProductById(id: string): Promise<Product> {
  try {
    const [product] = await db
      .select()
      .from(products)
      .where(eq(products.id, id))
      .limit(1);

    if (!product) {
      throw new ProductError("Producto no encontrado", 404);
    }

    return product;
  }
  catch (error) {
    if (error instanceof ProductError) {
      throw error;
    }
    throw new ProductError("Error al obtener el producto", 500);
  }
}

/**
 * Actualiza un producto existente
 * @param id - ID del producto a actualizar
 * @param data - Datos a actualizar
 * @returns El producto actualizado
 */
export async function updateProduct(id: string, data: UpdateProductInput): Promise<Product> {
  try {
    // Verificar que el producto existe
    const existingProduct = await getProductById(id);

    // Si se está cambiando el SKU, verificar que no exista otro producto con ese SKU
    if (data.sku && data.sku !== existingProduct.sku) {
      const duplicateProduct = await db
        .select()
        .from(products)
        .where(eq(products.sku, data.sku))
        .limit(1);

      if (duplicateProduct.length > 0) {
        throw new ProductError("Ya existe un producto con este SKU", 409);
      }
    }

    const [updatedProduct] = await db
      .update(products)
      .set({
        ...data,
        price: data.price?.toString(),
        updatedAt: new Date(),
      })
      .where(eq(products.id, id))
      .returning();

    return updatedProduct;
  }
  catch (error) {
    if (error instanceof ProductError) {
      throw error;
    }
    throw new ProductError("Error al actualizar el producto", 500);
  }
}

/**
 * Elimina un producto del sistema
 * @param id - ID del producto a eliminar
 */
export async function deleteProduct(id: string): Promise<void> {
  try {
    // Verificar que el producto existe
    await getProductById(id);

    await db
      .delete(products)
      .where(eq(products.id, id));
  }
  catch (error) {
    if (error instanceof ProductError) {
      throw error;
    }
    throw new ProductError("Error al eliminar el producto", 500);
  }
}

/**
 * Obtiene todos los productos con su información de inventario (quantity y location)
 * @param query - Parámetros de consulta (paginación, búsqueda, estado)
 * @returns Lista paginada de productos con inventario
 */
export async function getAllProductsWithInventory(query: ProductQueryParams) {
  const { page, limit, search, isActive } = query;
  const offset = (page - 1) * limit;

  try {
    // Construir condiciones de búsqueda
    const whereConditions = [];

    if (search) {
      whereConditions.push(
        ilike(products.name, `%${search}%`),
      );
    }

    if (isActive !== undefined) {
      whereConditions.push(eq(products.isActive, isActive));
    }

    const whereClause = whereConditions.length > 0
      ? and(...whereConditions)
      : undefined;

    // Obtener productos con paginación
    const productsList = await db
      .select()
      .from(products)
      .where(whereClause)
      .orderBy(desc(products.createdAt))
      .limit(limit)
      .offset(offset);

    // Por cada producto, obtener su inventario
    const productsWithInventory = await Promise.all(
      productsList.map(async (product) => {
        const inventoryRecord = await getInventoryByProductId(product.id);

        return {
          ...product,
          quantity: inventoryRecord?.quantity ?? 0,
          location: inventoryRecord?.location ?? "Desconocida",
        };
      }),
    );

    // Obtener total de registros para paginación
    const [totalResult] = await db
      .select({ count: count() })
      .from(products)
      .where(whereClause);

    const total = totalResult.count;
    const totalPages = Math.ceil(total / limit);

    return {
      data: productsWithInventory,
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
    throw new ProductError("Error al obtener los productos con inventario", 500);
  }
}
