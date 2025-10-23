"use client";

import { Button } from "@/components/ui/button";
import { AlertCircle, ArrowLeft, RefreshCw } from "lucide-react";
import { useSalesData } from "../../_lib";

export function SaleError() {
  const { error, setCurrentStep } = useSalesData();

  const handleGoBack = () => {
    setCurrentStep("customer");
  };

  const handleRetry = () => {
    setCurrentStep("review");
  };

  return (
    <div className="flex flex-col gap-6 h-full">
      {/* Error Icon and Message */}
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="p-4 rounded-full bg-red-500/10 border border-red-500/20">
          <AlertCircle className="size-8 text-red-500" />
        </div>

        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-red-400">
            Error en la compra
          </h3>
          <p className="text-sm text-muted-foreground">
            Ha ocurrido un error al procesar la venta. Por favor, revisa los
            datos e intenta nuevamente.
          </p>
        </div>
      </div>

      {/* Error Details */}
      <div className="space-y-3">
        <h4 className="text-xs uppercase tracking-wider text-muted-foreground">
          Detalles del error
        </h4>
        <div className="p-4 rounded-lg bg-red-500/5 border border-red-500/10">
          <p className="text-sm text-red-300 font-mono wrap-break-word">
            {error?.message || "Error desconocido"}
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-3 pt-2 mt-auto">
        <Button
          variant="outline"
          onClick={handleGoBack}
          className="border-zinc-800 hover:bg-zinc-900"
        >
          <ArrowLeft className="size-3.5" />
          Volver
        </Button>
        <Button onClick={handleRetry}>
          Reintentar
          <RefreshCw className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}
