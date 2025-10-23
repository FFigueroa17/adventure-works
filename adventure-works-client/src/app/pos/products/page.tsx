"use client";

import { StatsGrid } from "@/components/stats-grid";
import { ProductGrid } from "./_components/product-grid";
import { Product } from "./_lib/types";
import { Package, CheckCircle, AlertTriangle, XCircle } from "lucide-react";
import { useState } from "react";
import { ProductDialog } from "@/app/pos/products/_components/product-dialog";
import { Button } from "@/components/ui/button";
import { products as initialProducts } from "../_lib/dummy-data";

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>(initialProducts);

  // Calculate stats from current products
  const stats = {
    total: products.length,
    active: products.filter((p) => p.status === "Activo").length,
    lowStock: products.filter((p) => p.quantity > 0 && p.quantity <= 10).length,
    outOfStock: products.filter((p) => p.quantity === 0).length,
  };

  return (
    <>
      {/* Page intro */}
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold">Inventario de productos</h1>
          <p className="text-sm text-muted-foreground">
            Administra tu inventario de productos con facilidad. Crea, edita o
            elimina productos.
          </p>
        </div>

        <ProductDialog>
          <Button>Agregar producto</Button>
        </ProductDialog>
      </div>

      {/* Stats */}
      <StatsGrid
        stats={[
          {
            title: "Total Productos",
            value: stats.total.toString(),
            change: {
              value: "+12%",
              trend: "up",
            },
            icon: <Package className="size-5" />,
          },
          {
            title: "Activos",
            value: stats.active.toString(),
            change: {
              value: "+8%",
              trend: "up",
            },
            icon: <CheckCircle className="size-5" />,
          },
          {
            title: "Bajo Stock",
            value: stats.lowStock.toString(),
            change: {
              value: "+3",
              trend: "up",
            },
            icon: <AlertTriangle className="size-5" />,
          },
          {
            title: "Fuera de Stock",
            value: stats.outOfStock.toString(),
            change: {
              value: "-2",
              trend: "down",
            },
            icon: <XCircle className="size-5" />,
          },
        ]}
      />

      {/* Products Grid */}
      <div className="min-h-screen flex-1 md:min-h-min">
        <ProductGrid products={products} onProductsChange={setProducts} />
      </div>
    </>
  );
}
