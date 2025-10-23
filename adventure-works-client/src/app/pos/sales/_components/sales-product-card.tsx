"use client";

import { Product } from "../../products/_lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Minus, Plus, Package } from "lucide-react";
import { useState } from "react";
import Image from "next/image";
import { useSalesStore } from "../_lib/store";

interface SalesProductCardProps {
  product: Product;
}

export function SalesProductCard({ product }: SalesProductCardProps) {
  const [quantity, setQuantity] = useState(0);
  const addToCart = useSalesStore((state) => state.addToCart);

  const handleQuantityChange = (value: string) => {
    const num = parseInt(value) || 0;
    setQuantity(Math.max(0, Math.min(num, product.quantity)));
  };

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
    <div className="group relative flex flex-col gap-3 rounded-xl border border-border bg-linear-to-br from-sidebar/60 to-sidebar p-4 transition-colors hover:border-border/80">
      {/* Product Image */}
      <Image
        width={400}
        height={400}
        src={product.image}
        alt={product.name}
        className="w-full aspect-square object-cover rounded-lg"
      />

      {/* Product Details */}
      <div className="flex flex-col gap-2">
        <div>
          <h3 className="font-medium text-base line-clamp-1">{product.name}</h3>
          <p className="text-sm text-muted-foreground">{product.brand}</p>
        </div>

        {/* Price */}
        <div className="text-lg font-mono">
          {product.currency}{" "}
          {product.price.toLocaleString("es-ES", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}{" "}
          <span className="text-sm font-normal text-muted-foreground">c/u</span>
        </div>

        {/* Stock Badge */}
        <Badge
          variant="outline"
          className="w-fit text-muted-foreground py-1 px-2"
        >
          <Package className="size-3.5" />
          {product.quantity} disponibles
        </Badge>

        {/* Quantity Controls */}
        <div className="flex items-center gap-2 mt-2">
          <Button
            size="icon"
            variant="outline"
            onClick={handleDecrement}
            disabled={quantity === 0}
            className="size-8 shrink-0"
          >
            <Minus className="size-4" />
          </Button>
          <Input
            type="number"
            value={quantity}
            onChange={(e) => handleQuantityChange(e.target.value)}
            className="text-center h-8 px-2"
            min="0"
            max={product.quantity}
          />
          <Button
            size="icon"
            variant="outline"
            onClick={handleIncrement}
            disabled={quantity >= product.quantity}
            className="size-8 shrink-0"
          >
            <Plus className="size-4" />
          </Button>
        </div>

        {/* Add to Cart Button */}
        <Button
          onClick={handleAddToCart}
          disabled={quantity === 0 || product.quantity === 0}
          className="w-full mt-2 bg-emerald-600 hover:bg-emerald-700"
        >
          Agregar al carrito
        </Button>
      </div>
    </div>
  );
}
