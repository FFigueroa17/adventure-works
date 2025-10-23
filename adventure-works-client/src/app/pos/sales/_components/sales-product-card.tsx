"use client";

import { Product } from "../../products/_lib/types";
import { Button } from "@/components/ui/button";
import { Minus, Plus, Package, X } from "lucide-react";
import { useState } from "react";
import Image from "next/image";
import { useSalesStore } from "../_lib/store";

interface SalesProductCardProps {
  product: Product;
}

export function SalesProductCard({ product }: SalesProductCardProps) {
  const [quantity, setQuantity] = useState(0);
  const addToCart = useSalesStore((state) => state.addToCart);

  const handleDecrement = () => {
    setQuantity((prev) => Math.max(0, prev - 1));
  };

  const handleIncrement = () => {
    setQuantity((prev) => Math.min(product.quantity, prev + 1));
  };

  const handleAddToCart = () => {
    if (quantity > 0) {
      addToCart(product, quantity);
      setQuantity(0);
    }
  };

  return (
    <div className="group relative flex flex-row items-center justify-center gap-6 rounded-xl border border-border bg-linear-to-br from-sidebar/60 to-sidebar p-4 transition-colors hover:border-border/80">
      {/* Left Column */}
      <div className="flex flex-col gap-3 w-[45%]">
        {/* Product Image */}
        <Image
          width={200}
          height={400}
          src={product.image}
          alt={product.name}
          className="w-full h-auto object-cover rounded-lg"
        />

        {/* Quantity Controls */}
        <div className="flex items-center justify-center gap-2 w-full">
          <Button
            size="icon"
            variant="outline"
            onClick={handleDecrement}
            disabled={quantity === 0}
            className="size-7 shrink-0"
          >
            <Minus className="size-4" />
          </Button>
          <div className="flex items-center gap-1 bg-sidebar-accent px-1.5 py-0.5 rounded-md">
            <X className="size-2.5 text-muted-foreground" />
            <span className="text-sm">
              {quantity}
            </span>
          </div>
          <Button
            size="icon"
            onClick={handleIncrement}
            disabled={quantity >= product.quantity}
            className="size-7 shrink-0"
          >
            <Plus className="size-4" />
          </Button>
        </div>
      </div>

      {/* Product Details */}
      <div className="flex flex-col gap-2 flex-1 h-full">
        <div>
          <h3 className="font-medium text-base line-clamp-1">{product.name}</h3>
          <p className="text-sm text-muted-foreground flex items-center gap-2 mt-2">
            <Package className="size-3.5" />
            {product.quantity} disponibles
          </p>
        </div>

        {/* Price */}
        <div className="text-lg font-mono">
          {product.currency}{" "}
          {product.price.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}{" "}
          <span className="text-sm font-normal text-muted-foreground">c/u</span>
        </div>

        {/* Bottom Controls */}
        <div className="flex items-center gap-2 mt-auto">
          {/* Add to Cart Button */}
          <Button
            onClick={handleAddToCart}
            variant={
              quantity === 0 || product.quantity === 0 ? "outline" : "default"
            }
            disabled={quantity === 0 || product.quantity === 0}
          >
            Agregar al carrito
            <Plus className="size-4 ml-1" />
          </Button>
        </div>
      </div>
    </div>
  );
}
