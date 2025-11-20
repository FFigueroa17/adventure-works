"use client";

import { CartSummary } from "./cart/cart-summary";
import { CustomerForm } from "./cart/customer-form";
import { SaleReview } from "./cart/sale-review";
import { SaleLoading } from "./cart/sale-loading";
import { SaleSuccess } from "./cart/sale-success";
import { SaleError } from "./cart/sale-error";
import { useSalesStore } from "../_lib/store";

export function PurchaseDetailsPanel() {
  const currentStep = useSalesStore((state) => state.currentStep);

  return (
    <div className="absolute top-0 right-0 h-[calc(100vh-6rem)] flex flex-col rounded-xl border border-border bg-linear-to-br from-sidebar/60 to-sidebar p-6 space-y-6 w-[450px]">
      {/* Header */}
      <h2 className="text-lg font-medium">Detalles de la compra</h2>

      {/* Content based on step */}
      <div className="flex-1 min-h-0">
        {currentStep === "cart" && <CartSummary />}
        {currentStep === "customer" && <CustomerForm />}
        {currentStep === "review" && <SaleReview />}
        {currentStep === "loading" && <SaleLoading />}
        {currentStep === "success" && <SaleSuccess />}
        {currentStep === "error" && <SaleError />}
      </div>
    </div>
  );
}
