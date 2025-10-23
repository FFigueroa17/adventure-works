"use client";

import { Product } from "../../products/_lib/types";
import { SalesProductCard } from "./sales-product-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
} from "@/components/ui/pagination";
import { Search, Folder } from "lucide-react";
import { useState, useMemo } from "react";
import * as React from "react";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

interface SalesProductGridProps {
  products: Product[];
  selectedCategory: string;
}

const ITEMS_PER_PAGE = 6;

export function SalesProductGrid({
  products,
  selectedCategory,
}: SalesProductGridProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Filter products
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesCategory =
        selectedCategory === "Todos" || product.category === selectedCategory;
      const isActive = product.status === "Activo";
      return matchesSearch && matchesCategory && isActive;
    });
  }, [products, searchQuery, selectedCategory]);

  // Pagination
  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  // Reset to page 1 when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory]);

  const hasProducts = paginatedProducts.length > 0;

  return (
    <div className="space-y-3">
      {/* Products title and items count */}
      <div className="flex items-end justify-between">
        <h2 className="text-lg">Productos</h2>

        {/* Items count */}
        <p className="text-sm text-muted-foreground whitespace-nowrap">
          Mostrando{" "}
          <span className="text-foreground">{paginatedProducts.length}</span> de{" "}
          <span className="text-foreground">{filteredProducts.length}</span>{" "}
          ítems
        </p>
      </div>

      {/* Search and Filters */}
      <div className="flex items-end justify-between mb-4">
        {/* Search */}
        <div className="relative min-w-96">
          <Input
            className="ps-9 bg-background bg-linear-to-br from-accent/60 to-accent"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Busca por nombre..."
            type="text"
            aria-label="Buscar productos"
          />
          <div className="pointer-events-none absolute inset-y-0 start-0 flex items-center justify-center ps-2 text-muted-foreground/60">
            <Search className="size-5" aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* Products Grid */}
      {!hasProducts && (
        <div className="flex min-h-[400px] items-center justify-center">
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon" className="size-12">
                <Folder />
              </EmptyMedia>
              <EmptyTitle>No hay productos disponibles</EmptyTitle>
              <EmptyDescription>
                No se encontraron productos que coincidan con tu búsqueda.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </div>
      )}

      {hasProducts && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            {paginatedProducts.map((product) => (
              <SalesProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between gap-3">
              <p
                className="flex-1 whitespace-nowrap text-sm text-muted-foreground"
                aria-live="polite"
              >
                Página <span className="text-foreground">{currentPage}</span> de{" "}
                <span className="text-foreground">{totalPages}</span>
              </p>
              <Pagination className="w-auto">
                <PaginationContent className="gap-3">
                  <PaginationItem>
                    <Button
                      variant="outline"
                      className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
                      onClick={() =>
                        setCurrentPage((prev) => Math.max(1, prev - 1))
                      }
                      disabled={currentPage === 1}
                      aria-label="Ir a la página anterior"
                    >
                      Anterior
                    </Button>
                  </PaginationItem>
                  <PaginationItem>
                    <Button
                      variant="outline"
                      className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
                      onClick={() =>
                        setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                      }
                      disabled={currentPage === totalPages}
                      aria-label="Ir a la siguiente página"
                    >
                      Siguiente
                    </Button>
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </>
      )}
    </div>
  );
}
