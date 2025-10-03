import { prisma } from "@/lib/prisma";

/**
 * Database service layer for Adventure Works API
 *
 * This module provides high-level database operations for the Adventure Works
 * e-commerce system, including user management, product catalog, inventory,
 * and sales order operations.
 *
 * @example
 * ```typescript
 * import { dbService } from './services/database.js';
 *
 * const users = await dbService.users.findAll();
 * const product = await dbService.products.findById('uuid');
 * ```
 */
export const dbService = {
  /**
   * User-related database operations
   */
  users: {
    /**
     * Find all users with optional pagination
     * @param options - Pagination and filtering options
     * @param options.skip - Number of users to skip
     * @param options.take - Number of users to take
     * @returns Promise resolving to array of users
     */
    async findAll(options?: { skip?: number; take?: number }) {
      return prisma.user.findMany({
        skip: options?.skip,
        take: options?.take,
        select: {
          id: true,
          email: true,
          name: true,
          createdAt: true,
          // Exclude passwordHash for security
        },
      });
    },

    /**
     * Find a user by ID
     * @param id - User UUID
     * @returns Promise resolving to user or null
     */
    async findById(id: string) {
      return prisma.user.findUnique({
        where: { id },
        select: {
          id: true,
          email: true,
          name: true,
          createdAt: true,
          orders: {
            select: {
              id: true,
              orderNumber: true,
              status: true,
              totalAmount: true,
              createdAt: true,
            },
          },
        },
      });
    },

    /**
     * Find a user by email
     * @param email - User email address
     * @returns Promise resolving to user or null
     */
    async findByEmail(email: string) {
      return prisma.user.findUnique({
        where: { email },
      });
    },

    /**
     * Create a new user
     * @param data - User data including email, name, and password hash
     * @param data.email - User email
     * @param data.name - User name
     * @param data.passwordHash - User password hash
     * @returns Promise resolving to created user
     */
    async create(data: {
      email: string;
      name: string;
      passwordHash: string;
    }) {
      return prisma.user.create({
        data,
        select: {
          id: true,
          email: true,
          name: true,
          createdAt: true,
        },
      });
    },
  },

  /**
   * Product-related database operations
   */
  products: {
    /**
     * Find all active products with optional pagination
     * @param options - Pagination and filtering options
     * @param options.skip - Number of products to skip
     * @param options.take - Number of products to take
     * @returns Promise resolving to array of products with inventory
     */
    async findAll(options?: { skip?: number; take?: number }) {
      return prisma.product.findMany({
        where: { isActive: true },
        skip: options?.skip,
        take: options?.take,
        include: {
          inventory: true,
        },
      });
    },

    /**
     * Find a product by ID
     * @param id - Product UUID
     * @returns Promise resolving to product with inventory or null
     */
    async findById(id: string) {
      return prisma.product.findUnique({
        where: { id },
        include: {
          inventory: true,
        },
      });
    },

    /**
     * Find a product by SKU
     * @param sku - Product SKU
     * @returns Promise resolving to product with inventory or null
     */
    async findBySku(sku: string) {
      return prisma.product.findUnique({
        where: { sku },
        include: {
          inventory: true,
        },
      });
    },

    /**
     * Create a new product
     * @param data - Product data
     * @param data.sku - Product SKU
     * @param data.name - Product name
     * @param data.description - Product description
     * @param data.price - Product price
     * @param data.initialQuantity - Product initial quantity
     * @param data.location - Product location
     * @returns Promise resolving to created product
     */
    async create(data: {
      sku: string;
      name: string;
      description?: string;
      price: number;
      initialQuantity?: number;
      location?: string;
    }) {
      return prisma.product.create({
        data: {
          sku: data.sku,
          name: data.name,
          description: data.description,
          price: data.price,
          inventory: data.initialQuantity !== undefined
            ? {
                create: {
                  quantity: data.initialQuantity,
                  location: data.location,
                },
              }
            : undefined,
        },
        include: {
          inventory: true,
        },
      });
    },
  },

  /**
   * Sales order-related database operations
   */
  orders: {
    /**
     * Find all orders with optional pagination
     * @param options - Pagination and filtering options
     * @param options.skip - Number of orders to skip
     * @param options.take - Number of orders to take
     * @returns Promise resolving to array of orders with items
     */
    async findAll(options?: { skip?: number; take?: number }) {
      return prisma.salesOrderHeader.findMany({
        skip: options?.skip,
        take: options?.take,
        include: {
          customer: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  sku: true,
                  name: true,
                },
              },
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      });
    },

    /**
     * Find an order by ID
     * @param id - Order UUID
     * @returns Promise resolving to order with items or null
     */
    async findById(id: string) {
      return prisma.salesOrderHeader.findUnique({
        where: { id },
        include: {
          customer: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  sku: true,
                  name: true,
                },
              },
            },
          },
        },
      });
    },

    /**
     * Create a new sales order
     * @param data - Order data including customer and items
     * @param data.orderNumber - Order number
     * @param data.customerId - Customer ID
     * @param data.items - Order items
     * @returns Promise resolving to created order
     */
    async create(data: {
      orderNumber: string;
      customerId: string;
      items: Array<{
        productId: string;
        quantity: number;
        unitPrice: number;
      }>;
    }) {
      const lineTotals = data.items.map(item => item.quantity * item.unitPrice);
      const totalAmount = lineTotals.reduce((sum, total) => sum + total, 0);

      return prisma.salesOrderHeader.create({
        data: {
          orderNumber: data.orderNumber,
          customerId: data.customerId,
          totalAmount,
          items: {
            create: data.items.map(item => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              lineTotal: item.quantity * item.unitPrice,
            })),
          },
        },
        include: {
          customer: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  sku: true,
                  name: true,
                },
              },
            },
          },
        },
      });
    },
  },
};
