"use client";

import { Button } from "@/components/ui/button";
import { Eye, Printer, Plus, CheckCheck } from "lucide-react";
import { useSalesStore } from "../../_lib/store";

export const SaleSuccess = () => {
  const clearCart = useSalesStore((state) => state.clearCart);

  const handleViewDTE = () => {
    // TODO: Implement view DTE/XML functionality
    console.log("View DTE/XML clicked");
  };

  const handlePrintDTE = () => {
    // TODO: Implement print DTE/XML functionality
    console.log("Print DTE/XML clicked");
  };

  const handleNewSale = () => {
    clearCart();
  };

  return (
    <div className="flex flex-col items-center justify-center h-full space-y-8">
      {/* Success Animation */}
      <CheckCheck className="size-10 text-primary" />

      {/* Success Message */}
      <h2 className="font-medium text-foreground uppercase tracking-wider text-center max-w-xs">
        ¡Compra realizada con éxito!
      </h2>

      {/* Action Buttons */}
      <div className="flex flex-col items-center justify-center gap-4 w-full">
        {/* First Row - Side by Side */}
        <div className="flex gap-3">
          <Button variant="outline" onClick={handleViewDTE}>
            <Eye className="size-3.5 mr-1" />
            Ver DTE/XML
          </Button>
          <Button variant="outline" onClick={handlePrintDTE}>
            <Printer className="size-3.5 mr-1" />
            Imprimir DTE/XML
          </Button>
        </div>

        {/* Second Row - Primary Action */}
        <Button onClick={handleNewSale}>
          <Plus className="size-3.5 mr-1" />
          Realizar una nueva venta
        </Button>
      </div>
    </div>
  );
};
