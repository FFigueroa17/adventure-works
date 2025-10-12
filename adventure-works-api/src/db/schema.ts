import { relations } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";

/**
 * Roles table
 * Defines the available roles that users can assume.
 */
export const roles = pgTable("roles", {
  id: uuid("id").primaryKey().defaultRandom(),

  name: varchar("name", { length: 64 }).notNull().unique(),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

/**
 * Users table
 * Stores user account credentials and info.
 */
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),

  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),

  roleId: uuid("role_id").references(() => roles.id, { onDelete: "set null" }),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, t => [
  index("ix_users_role").on(t.roleId),
]);

/**
 * Products table
 * Describes sellable products in the system.
 */
export const products = pgTable("products", {
  id: uuid("id").primaryKey().defaultRandom(),

  sku: varchar("sku", { length: 64 }).notNull().unique(),

  name: text("name").notNull(),
  description: text("description"),
  price: numeric("price", { precision: 12, scale: 2 }).notNull(),

  isActive: boolean("is_active").notNull().default(true),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

/**
 * Inventory table
 * Tracks stock quantity per product.
 * One row per product.
 */
export const inventory = pgTable("inventory", {
  id: uuid("id").primaryKey().defaultRandom(),

  productId: uuid("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" })
    .unique(),

  quantity: integer("quantity").notNull().default(0),
  location: text("location"),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, t => [
  // Unique inventory per product
  uniqueIndex("ux_inventory_product").on(t.productId),
]);

/**
 * Sales Order Header table
 * Stores basic order info (one per order)
 */
export const salesOrderHeader = pgTable("sales_order_header", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderNumber: varchar("order_number", { length: 40 }).notNull().unique(),

  customerId: uuid("customer_id")
    .notNull()
    .references(() => users.id, { onDelete: "restrict" }),

  status: varchar("status", { length: 20 }).notNull().default("NEW"),
  totalAmount: numeric("total_amount", { precision: 12, scale: 2 }).notNull(),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, t => [
  index("ix_soh_customer").on(t.customerId),
  uniqueIndex("ux_soh_order_number").on(t.orderNumber),
]);

/**
 * Sales Order Detail table
 * Stores individual product lines for orders.
 */
export const salesOrderDetail = pgTable("sales_order_detail", {
  id: uuid("id").primaryKey().defaultRandom(),

  orderId: uuid("order_id")
    .notNull()
    .references(() => salesOrderHeader.id, { onDelete: "cascade" }),

  productId: uuid("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "restrict" }),

  quantity: integer("quantity").notNull(),

  unitPrice: numeric("unit_price", { precision: 12, scale: 2 }).notNull(),
  lineTotal: numeric("line_total", { precision: 12, scale: 2 }).notNull(),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, t => [
  index("ix_sod_order").on(t.orderId),
  index("ix_sod_product").on(t.productId),
]);

/**
 * User relations: Link users to their orders and role.
 */
export const usersRelations = relations(users, ({ one, many }) => ({
  role: one(roles, {
    fields: [users.roleId],
    references: [roles.id],
  }),
  orders: many(salesOrderHeader),
}));

/**
 * Role relations: Link roles to their users.
 */
export const rolesRelations = relations(roles, ({ many }) => ({
  users: many(users),
}));

/**
 * Product relations: links to inventory (one-to-one) and sales items (many).
 */
export const productsRelations = relations(products, ({ one, many }) => ({
  inventory: one(inventory, {
    fields: [products.id],
    references: [inventory.productId],
  }),
  items: many(salesOrderDetail),
}));

/**
 * Inventory relations: link each inventory row to its product.
 */
export const inventoryRelations = relations(inventory, ({ one }) => ({
  product: one(products, {
    fields: [inventory.productId],
    references: [products.id],
  }),
}));

/**
 * Sales Order Header relations: connects an order to its customer and its lines.
 */
export const salesOrderHeaderRelations = relations(salesOrderHeader, ({ one, many }) => ({
  customer: one(users, {
    fields: [salesOrderHeader.customerId],
    references: [users.id],
  }),
  items: many(salesOrderDetail),
}));

/**
 * Sales Order Detail relations: links a line to its order and product.
 */
export const salesOrderDetailRelations = relations(salesOrderDetail, ({ one }) => ({
  order: one(salesOrderHeader, {
    fields: [salesOrderDetail.orderId],
    references: [salesOrderHeader.id],
  }),
  product: one(products, {
    fields: [salesOrderDetail.productId],
    references: [products.id],
  }),
}));

/**
 * ZOD SCHEMAS
 */

// Roles schemas
export const insertRoleSchema = createInsertSchema(roles);
export const selectRoleSchema = createSelectSchema(roles);

// Users schemas
export const insertUserSchema = createInsertSchema(users);
export const selectUserSchema = createSelectSchema(users);

// Products schemas
export const insertProductSchema = createInsertSchema(products);
export const selectProductSchema = createSelectSchema(products);

// Inventory schemas
export const insertInventorySchema = createInsertSchema(inventory);
export const selectInventorySchema = createSelectSchema(inventory);

// Sales Order Header schemas
export const insertSalesOrderHeaderSchema = createInsertSchema(salesOrderHeader);
export const selectSalesOrderHeaderSchema = createSelectSchema(salesOrderHeader);

// Sales Order Detail schemas
export const insertSalesOrderDetailSchema = createInsertSchema(salesOrderDetail);
export const selectSalesOrderDetailSchema = createSelectSchema(salesOrderDetail);

/**
 * Type exports
 */

// Roles
export type Role = typeof roles.$inferSelect;
export type NewRole = typeof roles.$inferInsert;

// Users
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

// Products
export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;

// Inventory
export type Inventory = typeof inventory.$inferSelect;
export type NewInventory = typeof inventory.$inferInsert;

// Sales Order Header
export type SalesOrderHeader = typeof salesOrderHeader.$inferSelect;
export type NewSalesOrderHeader = typeof salesOrderHeader.$inferInsert;

// Sales Order Detail
export type SalesOrderDetail = typeof salesOrderDetail.$inferSelect;
export type NewSalesOrderDetail = typeof salesOrderDetail.$inferInsert;
