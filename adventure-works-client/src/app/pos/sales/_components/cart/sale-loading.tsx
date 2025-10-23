"use client";

import { Spinner } from "@/components/ui/spinner";
import { useEffect } from "react";

export const SaleLoading = () => {
  useEffect(() => {
    // Simulate API call delay
    const timer = setTimeout(() => {
      // After loading completes, you might want to go to a success step or back to cart
      // For now, we'll just simulate completion
      console.log("Purchase completed successfully!");
      // You can add a success step or redirect as needed
    }, 3000); // 3 seconds delay

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-full space-y-8">
      {/* Loading Spinner */}
      <Spinner className="size-8 text-emerald-500" />

      {/* Text Content */}
      <div className="text-center space-y-4">
        <h2 className="font-medium uppercase tracking-wider max-w-xs">
          ESTAMOS GENERANDO TU COMPROBANTE
        </h2>
        <p className="text-muted-foreground text-sm max-w-xs mx-auto">
          Esto puede tardar unos segundos, por favor no cierres la ventana.
        </p>
      </div>
    </div>
  );
};
