import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import {
  getProductsWithInventory,
  productsKeys,
} from "../products/_lib/queries";
import { SalesView } from "./_components/sales-view";

import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Adventure Works | Ventas",
  description: "Gestiona tus ventas y procesa transacciones de productos.",
};

export default async function SalesPage() {
  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: productsKeys.withInventory(),
    queryFn: getProductsWithInventory,
  });

  return (
    <div className="space-y-6 relative">
      {/* Page intro */}
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">Ventas</h1>
        <p className="text-sm text-muted-foreground max-w-lg leading-relaxed text-pretty">
          Gestiona tus ventas de productos. Selecciona productos, agrega al
          carrito y completa la información del cliente.
        </p>
      </div>

      {/* Sales View */}
      <HydrationBoundary state={dehydrate(queryClient)}>
        <SalesView />
      </HydrationBoundary>
    </div>
  );
}
