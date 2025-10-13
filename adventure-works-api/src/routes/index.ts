import { Router } from "express";

import inventoryRoutes from "./inventory.route.ts";
import productRoutes from "./product.route.ts";
import roleRoutes from "./role.route.ts";
import salesOrderDetailRoutes from "./sales-order-detail.route.ts";
import salesOrderHeaderRoutes from "./sales-order-header.route.ts";
import userRoutes from "./user.route.ts";

const router = Router();

// Rutas de autenticación y usuarios
router.use("/users", userRoutes);

// Rutas de roles
router.use("/roles", roleRoutes);

// Rutas de productos
router.use("/products", productRoutes);

// Rutas de inventario
router.use("/inventory", inventoryRoutes);

// Rutas de órdenes de venta
router.use("/sales-order-headers", salesOrderHeaderRoutes);
router.use("/sales-order-details", salesOrderDetailRoutes);

export default router;
