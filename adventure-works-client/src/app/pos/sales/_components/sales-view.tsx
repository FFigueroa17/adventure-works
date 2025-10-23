"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CategoryFilter } from "./category-filter";
import { SalesProductGrid } from "./sales-product-grid";
import { PurchaseDetailsPanel } from "./purchase-details-panel";
import {
  getProductsWithInventory,
  productsKeys,
} from "../../products/_lib/queries";

export function SalesView() {
  const [selectedCategory, setSelectedCategory] = useState("Todos");

  const { data } = useQuery({
    queryKey: productsKeys.withInventory(),
    queryFn: getProductsWithInventory,
  });

  const products = data ?? [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] xl:grid-cols-[1fr_450px] gap-6">
      {/* Left Column - Products */}
      <div className="space-y-6">
        <CategoryFilter
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
        />
        <SalesProductGrid
          products={products}
          selectedCategory={selectedCategory}
        />
      </div>

      {/* Right Column - Purchase Details */}
      <PurchaseDetailsPanel />
    </div>
  );
}
