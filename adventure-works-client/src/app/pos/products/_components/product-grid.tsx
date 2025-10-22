"use client";

import { Product } from "../_lib/types";
import { ProductCard } from "./product-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
} from "@/components/ui/pagination";
import { Search, Filter, Folder } from "lucide-react";
import { useState, useMemo, useId, useRef } from "react";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

interface ProductGridProps {
  products: Product[];
  onProductUpdate: (products: Product[]) => void;
}

const ITEMS_PER_PAGE = 6;

export function ProductGrid({ products, onProductUpdate }: ProductGridProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);

  // Filter products
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesStatus =
        statusFilter.length === 0 || statusFilter.includes(product.status);
      return matchesSearch && matchesStatus;
    });
  }, [products, searchQuery, statusFilter]);

  // Pagination
  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  // Reset to page 1 when filters change
  useMemo(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter]);

  const handleStatusChange = (checked: boolean, value: string) => {
    setStatusFilter((prev) => {
      if (checked) {
        return [...prev, value];
      } else {
        return prev.filter((status) => status !== value);
      }
    });
  };

  const handleStatusToggle = (id: string) => {
    const updatedProducts = products.map((product) => {
      if (product.id === id) {
        return {
          ...product,
          status: product.status === "Activo" ? "Inactivo" : "Activo",
        } as Product;
      }
      return product;
    });
    onProductUpdate(updatedProducts);
  };

  const handleDelete = (id: string) => {
    const updatedProducts = products.filter((product) => product.id !== id);
    onProductUpdate(updatedProducts);
  };

  const statusOptions = [
    {
      value: "Activo",
      count: products.filter((p) => p.status === "Activo").length,
    },
    {
      value: "Inactivo",
      count: products.filter((p) => p.status === "Inactivo").length,
    },
  ];

  return (
    <div className="space-y-4">
      {/* Search and Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-96">
          <Input
            ref={inputRef}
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

        {/* Filter Button */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline">
              <Filter className="size-4 -ms-1.5 text-muted-foreground/60" />
              Filtros
              {statusFilter.length > 0 && (
                <span className="-me-1 ms-3 inline-flex h-5 max-h-full items-center rounded border border-border bg-background px-1 font-[inherit] text-[0.625rem] font-medium text-muted-foreground/70">
                  {statusFilter.length}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto min-w-36 p-3" align="end">
            <div className="space-y-3">
              <div className="text-xs font-medium uppercase text-muted-foreground/60">
                Estado
              </div>
              <div className="space-y-3">
                {statusOptions.map((option, i) => (
                  <div key={option.value} className="flex items-center gap-2">
                    <Checkbox
                      id={`${id}-${i}`}
                      checked={statusFilter.includes(option.value)}
                      onCheckedChange={(checked: boolean) =>
                        handleStatusChange(checked, option.value)
                      }
                    />
                    <Label
                      htmlFor={`${id}-${i}`}
                      className="flex grow justify-between gap-2 font-normal"
                    >
                      {option.value}{" "}
                      <span className="ms-2 text-xs text-muted-foreground">
                        {option.count}
                      </span>
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="flex min-h-[400px] items-center justify-center">
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Folder />
              </EmptyMedia>
              <EmptyTitle>No Projects Yet</EmptyTitle>
              <EmptyDescription>
                You haven&apos;t created any projects yet. Get started by
                creating your first project.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <div className="flex gap-2">
                <Button>Create Project</Button>
                <Button variant="outline">Import Project</Button>
              </div>
            </EmptyContent>
          </Empty>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {paginatedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onStatusToggle={handleStatusToggle}
                onDelete={handleDelete}
              />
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
                <span className="text-foreground">{totalPages}</span> |{" "}
                {filteredProducts.length} ítems de {products.length}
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
