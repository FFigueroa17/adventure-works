"use client";

import { Button } from "@/components/ui/button";
import { ArrowLeft, Check, CircleX, X } from "lucide-react";
import { useSalesData } from "../../_lib";
import { buildNewSalePayload } from "../../_lib/transform";
import { useMutation } from "@tanstack/react-query";
import { createSale, type CreateSaleResponse } from "../../_lib/mutations";
import { useSalesStore } from "../../_lib/store";
import { sendPDF } from "@/app/pos/sales/_lib/pdf";

export function SaleReview() {
  const {
    cartItems,
    customerData,
    subtotal,
    discountAmount,
    tax,
    total,
    setCurrentStep,
    setError,
    selectedPaymentMethod,
    selectedDocumentType,
    hasCustomerData,
    paymentMethod,
  } = useSalesData();

  const setLastSale = useSalesStore((state) => state.setLastSale);

  const handleGoBack = () => {
    setCurrentStep("customer");
  };

  const { mutate } = useMutation<
    CreateSaleResponse,
    Error,
    Parameters<typeof createSale>[0]
  >({
    mutationFn: createSale,
    onSuccess: async (response) => {
      setError(null);
      setLastSale(response.data);
      await sendPDF(response.data);
      setCurrentStep("success");
    },
    onError: (error) => {
      console.log({ error });
      setError(error);
      setCurrentStep("error");
    },
  });

  const handleCompletePurchase = () => {
    setCurrentStep("loading");
    const payload = buildNewSalePayload({
      cartItems,
      customerData,
      paymentMethod,
      total,
    });
    mutate(payload);
  };

  return (
    <div className="flex flex-col gap-6 h-full">
      {/* Product Details */}
      <div className="space-y-2">
        {cartItems.map((item) => (
          <div
            key={item.product.id}
            className="flex items-center gap-3 p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 w-full"
          >
            {/* Name */}
            <div className="flex-1 min-w-0 space-y-1">
              <h4 className="text-sm font-medium">{item.product.name}</h4>
              <p className="text-xs text-muted-foreground font-mono">
                ${" "}
                {item.product.price.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{" "}
                c/u
              </p>
            </div>

            {/* Quantity */}
            <div className="flex items-center gap-2 text-xs text-muted-foreground mr-12">
              <X className="size-3" />
              <span className="text-foreground font-medium">
                {item.quantity}
              </span>
            </div>

            {/* Total */}
            <div className="text-right min-w-[80px]">
              <p className="text-sm font-mono font-semibold">
                ${" "}
                {item.product.price.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{" "}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Summary of Charges */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-zinc-400 uppercase tracking-wider text-xs">
            SUBTOTAL
          </span>
          <span className="font-mono text-zinc-100">
            $ {subtotal.toFixed(2)}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-zinc-400 uppercase tracking-wider text-xs">
            DESCUENTO TOTAL
          </span>
          <span className="font-mono text-emerald-400">
            $ -{discountAmount.toFixed(2)}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-zinc-400 uppercase tracking-wider text-xs">
            IVA (13%)
          </span>
          <span className="font-mono text-zinc-100">$ {tax.toFixed(2)}</span>
        </div>
        <div className="flex items-center justify-between text-base font-semibold pt-2 border-t border-zinc-800">
          <span className="text-zinc-300 uppercase tracking-wider text-xs">
            TOTAL A PAGAR
          </span>
          <span className="font-mono text-zinc-100">$ {total.toFixed(2)}</span>
        </div>
      </div>

      {/* Customer Information */}
      <div className="space-y-3">
        <h3 className="text-xs uppercase tracking-wider text-muted-foreground">
          Información del cliente
        </h3>
        <div className="space-y-2">
          {!hasCustomerData && (
            <span className="text-sm text-muted-foreground flex items-center gap-2">
              <CircleX className="size-3.5" />
              N/A
            </span>
          )}

          {hasCustomerData && (
            <>
              <span className="text-sm text-foreground">
                {customerData?.fullName}
              </span>
              <span className="text-sm text-foreground">
                {customerData?.phone}
              </span>
              <span className="text-sm text-foreground">
                {customerData?.dui}
              </span>
              <span className="text-sm text-foreground">
                {customerData?.email}
              </span>
              <span className="text-sm text-foreground">
                {customerData?.address}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Payment Method and Document Type */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <h3 className="text-xs uppercase tracking-wider text-muted-foreground">
            Método de pago
          </h3>
          <div className="flex items-center gap-2">
            {selectedPaymentMethod && (
              <>
                <selectedPaymentMethod.icon className="size-4 text-zinc-400" />
                <span className="text-sm text-zinc-100">
                  {selectedPaymentMethod.label}
                </span>
              </>
            )}
          </div>
        </div>
        <div className="space-y-2">
          <h3 className="text-xs uppercase tracking-wider text-muted-foreground">
            Tipo de documento
          </h3>
          <div className="flex items-center gap-2">
            {selectedDocumentType && (
              <>
                <selectedDocumentType.icon className="size-4 text-zinc-400" />
                <span className="text-sm text-foreground">
                  {selectedDocumentType.label}
                </span>
              </>
            )}
          </div>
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
        <Button
          onClick={handleCompletePurchase}
          className="bg-emerald-600 hover:bg-emerald-700"
        >
          Completar compra
          <Check className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}
