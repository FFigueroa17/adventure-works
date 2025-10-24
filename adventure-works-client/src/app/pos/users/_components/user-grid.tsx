"use client";

import { User } from "../_lib/schema";
import { UserCard } from "./user-card";
import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
} from "@/components/ui/pagination";
import { Users } from "lucide-react";
import { useState, useMemo } from "react";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

interface UserGridProps {
  users: User[];
}

const ITEMS_PER_PAGE = 6;

export function UserGrid({ users }: UserGridProps) {
  const [currentPage, setCurrentPage] = useState(1);

  // Pagination
  const totalPages = Math.ceil(users.length / ITEMS_PER_PAGE);
  const paginatedUsers = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return users.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [users, currentPage]);

  return (
    <div className="space-y-4">
      {/* Users Grid */}
      {users.length === 0 ? (
        <div className="flex min-h-[400px] items-center justify-center">
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon" className="size-12">
                <Users />
              </EmptyMedia>
              <EmptyTitle>No hay usuarios registrados</EmptyTitle>
              <EmptyDescription>
                Aún no hay usuarios en el sistema. Los usuarios aparecerán aquí
                una vez sean registrados.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {paginatedUsers.map((user) => (
              <UserCard key={user.id} user={user} />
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
                {users.length} usuario(s)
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
