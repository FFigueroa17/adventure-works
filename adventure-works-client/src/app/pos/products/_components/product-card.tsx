"use client";

import { Product } from "../_lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Check,
  Package,
  MoreVertical,
  Minus,
  Edit,
  Power,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { ProductDialog } from "./product-dialog";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const handleStatusToggle = () => {
    // TODO: Update product status
  };

  const handleDelete = () => {
    // TODO: Delete product
  };

  const isActive = product.status === "Activo";

  return (
    <>
      <div className="group relative flex flex-row gap-4 rounded-xl border border-border bg-linear-to-br from-sidebar/60 to-sidebar p-4 transition-colors hover:border-border/80">
        {/* Product Image */}
        <Image
          width={100}
          height={100}
          src={product.image}
          alt={product.name}
          className="size-full w-48 object-cover rounded-lg"
        />

        {/* Product Details */}
        <div className="flex flex-col h-full gap-2">
          <div>
            <h3 className="font-medium text-base line-clamp-1 max-w-[180px]">
              {product.name}
            </h3>
            <p className="text-sm text-muted-foreground">{product.brand}</p>
          </div>

          {/* Price */}
          <div className="text-lg font-mono">
            {product.currency}{" "}
            {product.price.toLocaleString("es-ES", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}{" "}
            <span className="text-sm font-normal text-muted-foreground">
              c/u
            </span>
          </div>

          {/* Badges */}
          <div className="flex items-center gap-2 mt-auto">
            <Badge
              variant="outline"
              className={cn(
                "gap-1 py-1 px-2 text-xs",
                isActive
                  ? "text-emerald-500 border-emerald-600/50"
                  : "text-muted-foreground"
              )}
            >
              {isActive ? (
                <Check className="size-3.5" />
              ) : (
                <Minus className="size-3.5" />
              )}
              {product.status}
            </Badge>
            <Badge
              variant="outline"
              className="text-muted-foreground py-1 px-2"
            >
              <Package className="size-3.5" />
              {product.quantity} ítem(s)
            </Badge>
          </div>
        </div>

        {/* Actions Menu */}
        <div className="absolute right-2 top-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                size="icon"
                variant="ghost"
                className="size-8 shadow-none text-muted-foreground/60 hover:text-foreground"
                aria-label="Acciones del producto"
              >
                <MoreVertical className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-auto">
              <DropdownMenuGroup>
                <ProductDialog product={product}>
                  <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                    <Edit className="mr-1 size-3.5" />
                    Editar producto
                  </DropdownMenuItem>
                </ProductDialog>
                <DropdownMenuItem
                  onClick={handleStatusToggle}
                  // disabled={isUpdatePending}
                >
                  <Power className="mr-1 size-3.5" />
                  {isActive ? "Desactivar producto" : "Activar producto"}
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setShowDeleteDialog(true)}
                variant="destructive"
              >
                <Trash2 className="mr-1 size-3.5" />
                Eliminar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Esto eliminará permanentemente
              este producto.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
            // disabled={isUpdatePending}
            >
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              // disabled={isUpdatePending}
              className="bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
