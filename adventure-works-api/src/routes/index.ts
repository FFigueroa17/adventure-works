import { Router } from "express";

import authRoutes from "./auth.route.ts";
import dteRoutes from "./dte.route.ts";
import inventoryRoutes from "./inventory.route.ts";
import productRoutes from "./product.route.ts";
import roleRoutes from "./role.route.ts";
import salesRoutes from "./sales.route.ts";
import salesOrderDetailRoutes from "./sales-order-detail.route.ts";
import salesOrderHeaderRoutes from "./sales-order-header.route.ts";
import userRoutes from "./user.route.ts";

const router = Router();

// Rutas de autenticación
router.use("/auth", authRoutes);

// Rutas de usuarios
router.use("/users", userRoutes);

// Rutas de roles
router.use("/roles", roleRoutes);

// Rutas de productos
router.use("/products", productRoutes);

// Rutas de inventario
router.use("/inventory", inventoryRoutes);

// Rutas de ventas
router.use("/sales", salesRoutes);

// Rutas de órdenes de venta
router.use("/sales-order-headers", salesOrderHeaderRoutes);
router.use("/sales-order-details", salesOrderDetailRoutes);

// Rutas de DTEs (Documentos Tributarios Electrónicos)
router.use("/dtes", dteRoutes);

export default router;
