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

/**
 * Users table
 * Stores user account credentials and info.
 */
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),

  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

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
}, t => ({
  // Unique inventory per product
  productIdx: uniqueIndex("ux_inventory_product").on(t.productId),
}));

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
}, t => ({
  custIdx: index("ix_soh_customer").on(t.customerId),
  orderNumberUx: uniqueIndex("ux_soh_order_number").on(t.orderNumber),
}));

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
}, t => ({
  orderIdx: index("ix_sod_order").on(t.orderId),
  productIdx: index("ix_sod_product").on(t.productId),
}));

/**
 * User relations: Link users to their orders.
 */
export const usersRelations = relations(users, ({ many }) => ({
  orders: many(salesOrderHeader),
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
