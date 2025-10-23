"use client";

import { StatsGrid } from "@/components/stats-grid";
import { ProductGrid } from "./_components/product-grid";
import { Product } from "./_lib/types";
import { Package, CheckCircle, AlertTriangle, XCircle } from "lucide-react";
import { useState } from "react";
import { ProductDialog } from "@/app/pos/products/_components/product-dialog";
import { Button } from "@/components/ui/button";

const initialProducts: Product[] = [
  {
    id: "1",
    name: "Mountain-300 Blue 55",
    sku: "MT-300-BL-55",
    brand: "Global Cyclers",
    image:
      "https://images.unsplash.com/photo-1576435728678-68d0fbf94e91?w=400&h=400&fit=crop",
    price: 3879.99,
    currency: "$",
    quantity: 81,
    status: "Activo",
    category: "Mountain Bikes",
    supplier: "Global Cyclers",
    unitCost: 2500.0,
  },
  {
    id: "2",
    name: "Road-250 Red 48",
    sku: "RD-250-RD-48",
    brand: "Global Cyclers",
    image:
      "https://images.unsplash.com/photo-1571333250630-f0230c320b6d?w=400&h=400&fit=crop",
    price: 2443.35,
    currency: "$",
    quantity: 45,
    status: "Activo",
    category: "Road Bikes",
    supplier: "Global Cyclers",
    unitCost: 1500.0,
  },
  {
    id: "3",
    name: "Mountain-500 Silver 42",
    sku: "MT-500-SL-42",
    brand: "Global Cyclers",
    image:
      "https://images.unsplash.com/photo-1532298229144-0ec0c57515c7?w=400&h=400&fit=crop",
    price: 5120.0,
    currency: "$",
    quantity: 12,
    status: "Activo",
    category: "Mountain Bikes",
    supplier: "Global Cyclers",
    unitCost: 3200.0,
  },
  {
    id: "4",
    name: "Road-150 Black 44",
    sku: "RD-150-BK-44",
    brand: "Global Cyclers",
    image:
      "https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=400&h=400&fit=crop",
    price: 1899.99,
    currency: "$",
    quantity: 0,
    status: "Inactivo",
    category: "Road Bikes",
    supplier: "Global Cyclers",
    unitCost: 1200.0,
  },
  {
    id: "6",
    name: "Mountain-400 Silver 38",
    sku: "MT-400-SL-38",
    brand: "Global Cyclers",
    image:
      "https://images.unsplash.com/photo-1559348349-86f1f65817fe?w=400&h=400&fit=crop",
    price: 3299.99,
    currency: "$",
    quantity: 23,
    status: "Activo",
    category: "Mountain Bikes",
    supplier: "Global Cyclers",
    unitCost: 2100.0,
  },
];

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
