"use client";

import { Button } from "@/components/ui/button";
import { ShoppingBag, Package, Bike, Shirt } from "lucide-react";
import { cn } from "@/lib/utils";

interface CategoryFilterProps {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
}

const categories = [
  { value: "Todos", label: "Todos", icon: ShoppingBag },
  { value: "Accesorios", label: "Accesorios", icon: Package },
  { value: "Bicicletas", label: "Bicicletas", icon: Bike },
  { value: "Prendas", label: "Prendas", icon: Shirt },
];

export function CategoryFilter({
  selectedCategory,
  onCategoryChange,
}: CategoryFilterProps) {
  return (
    <div className="space-y-3">
      <h2 className="text-lg">Categorías</h2>
      <div className="flex flex-wrap flex-row gap-3">
        {categories.map((category) => {
          const Icon = category.icon;
          const isSelected = selectedCategory === category.value;

          return (
            <Button
              key={category.value}
              variant={isSelected ? "default" : "outline"}
              onClick={() => onCategoryChange(category.value)}
              className={cn(
                "h-auto min-w-32 flex-col gap-3 p-4 text-muted-foreground transition-colors duration-200",
                isSelected &&
                  "bg-sidebar-accent hover:bg-sidebar-accent/80 text-sidebar-accent-foreground"
              )}
            >
              <Icon strokeWidth={1} className="size-7" />
              <span className="text-sm">{category.label}</span>
            </Button>
          );
        })}
      </div>
    </div>
  );
}
