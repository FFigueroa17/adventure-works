"use client";

import { Spinner } from "@/components/ui/spinner";
import { useEffect } from "react";
import { useSalesStore } from "../../_lib/store";

export const SaleLoading = () => {
  const setCurrentStep = useSalesStore((state) => state.setCurrentStep);

  useEffect(() => {
    // Simulate API call delay
    const timer = setTimeout(() => {
      // Navigate to success step after loading completes
      setCurrentStep("success");
    }, 3000); // 3 seconds delay

    return () => clearTimeout(timer);
  }, [setCurrentStep]);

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
