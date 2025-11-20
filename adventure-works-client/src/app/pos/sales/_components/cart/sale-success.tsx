"use client";

import { Button } from "@/components/ui/button";
import { Eye, Plus, CheckCheck, Download, RefreshCw } from "lucide-react";
import { useSalesStore } from "../../_lib/store";
import { usePDF } from "@react-pdf/renderer";
import { InvoiceDocument } from "../../_pdf/invoice-document";
import { toast } from "sonner";
import { useState } from "react";

export const SaleSuccess = () => {
  const clearCart = useSalesStore((state) => state.clearCart);
  const lastSale = useSalesStore((state) => state.lastSale);
  const pdfRetryCount = useSalesStore((state) => state.pdfRetryCount);
  const incrementPdfRetryCount = useSalesStore(
    (state) => state.incrementPdfRetryCount
  );
  const resetPdfRetryCount = useSalesStore((state) => state.resetPdfRetryCount);

  const [pdfKey, setPdfKey] = useState(0);

  // Create the PDF document data
  const pdfData = lastSale
    ? {
        order: {
          id: lastSale.order?.id || "order-123",
          orderNumber: lastSale.order?.orderNumber || "ORD-2025-001",
          customerId: lastSale.order?.customerId || "customer-456",
          status: lastSale.order?.status || "completed",
          totalAmount: lastSale.order?.totalAmount || "565.00",
          createdAt: lastSale.order?.createdAt || new Date().toISOString(),
          updatedAt: lastSale.order?.updatedAt || new Date().toISOString(),
        },
        details: lastSale.details || [],
        dte: {
          id: lastSale.dte?.id || "dte-789",
          customer: lastSale.dte?.customer || "Juan Carlos Pérez",
          customerEmail: lastSale.dte?.customerEmail || "juan.perez@email.com",
          customerAddress:
            lastSale.dte?.customerAddress || "Colonia Escalón, San Salvador",
          customerDui: lastSale.dte?.customerDui || "12345678-9",
          customerPhone: lastSale.dte?.customerPhone || "2234-5678",
          customerNit: lastSale.dte?.customerNit || "12345678-9",
          payMethod: lastSale.dte?.payMethod || "efectivo",
          docType: lastSale.dte?.docType || "factura",
          numControl: lastSale.dte?.numControl || "1234567890",
          seal: lastSale.dte?.seal || "ABC123DEF456GHI789",
          salesOrderId: lastSale.dte?.salesOrderId || "order-123",
          createdAt: lastSale.dte?.createdAt || new Date().toISOString(),
          updatedAt: lastSale.dte?.updatedAt || new Date().toISOString(),
        },
      }
    : null;

  // Use the usePDF hook with error handling and retry key
  const [instance] = usePDF({
    document: pdfData ? (
      <InvoiceDocument data={pdfData} key={pdfKey} />
    ) : undefined,
  });

  // Log PDF generation errors for debugging
  if (instance.error) {
    console.error("PDF generation error:", instance.error);
    if (pdfRetryCount === 0) {
      toast.error(
        "Oops! Hubo un error al generar el PDF. Por favor, intenta nuevamente."
      );
    }
  }

  const handleRetryPdf = () => {
    incrementPdfRetryCount();
    setPdfKey((prev) => prev + 1);
    toast.info("Reintentando generar el PDF...");
  };

  const handleNewSale = () => {
    resetPdfRetryCount();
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
          {instance.loading && (
            <Button variant="outline" disabled>
              <Eye className="size-3.5 mr-1" />
              Generando...
            </Button>
          )}

          {instance.error && (
            <Button variant="outline" onClick={handleRetryPdf}>
              <RefreshCw className="size-3.5 mr-1" />
              Reintentar PDF
            </Button>
          )}

          {instance.url && !instance.loading && !instance.error && (
            <Button variant="outline" asChild>
              <a
                href={instance.url}
                download={`DTE-${pdfData?.dte.numControl || "unknown"}.pdf`}
              >
                <Download className="size-3.5 mr-1" />
                Descargar DTE
              </a>
            </Button>
          )}

          {!pdfData && (
            <Button variant="outline" disabled>
              <Eye className="size-3.5 mr-1" />
              No hay datos de venta
            </Button>
          )}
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
