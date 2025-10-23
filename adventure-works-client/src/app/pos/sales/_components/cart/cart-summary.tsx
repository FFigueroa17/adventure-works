"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  X,
  ShoppingCart,
  ChevronUp,
  ChevronDown,
  ArrowRight,
  Percent,
  Trash2,
  AlertTriangle,
  Banknote,
} from "lucide-react";
import { useSalesStore } from "../../_lib/store";
import { cn } from "@/lib/utils";
import { TAX_RATE, PAYMENT_METHODS } from "../../_lib/constants";
import {
  Empty,
  EmptyDescription,
  EmptyTitle,
  EmptyMedia,
  EmptyHeader,
} from "@/components/ui/empty";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { cartFormSchema, CartFormData } from "../../_lib/cart-form-schema";
import { useEffect } from "react";

export function CartSummary() {
  // Get current state from store
  const {
    cartItems,
    removeFromCart,
    updateQuantity,
    clearCart,
    setCurrentStep,
    updateFormData,
    getFormData,
  } = useSalesStore();

  // Initialize form with current store values
  const form = useForm<CartFormData>({
    resolver: zodResolver(cartFormSchema),
    defaultValues: getFormData(),
  });

  const {
    setValue,
    formState: { errors },
    control,
  } = form;
  const watchedValues = useWatch({ control });

  // Sync form changes with store
  useEffect(() => {
    updateFormData(watchedValues);
  }, [watchedValues, updateFormData]);

  // Sync store changes with form
  useEffect(() => {
    const storeData = getFormData();
    setValue("paymentMethod", storeData.paymentMethod);
    setValue("discountPercentage", storeData.discountPercentage);
    setValue("cashReceived", storeData.cashReceived);
  }, [setValue, getFormData]);

  // Calculate totals using form values
  const subtotal = cartItems.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  );
  const discountPercentage = watchedValues.discountPercentage ?? 0;
  const cashReceived = watchedValues.cashReceived ?? 0;
  const paymentMethod = watchedValues.paymentMethod ?? "credit";

  const discountAmount = (subtotal * discountPercentage) / 100;
  const tax = (subtotal - discountAmount) * TAX_RATE;
  const total = subtotal - discountAmount + tax;
  const change =
    paymentMethod === "cash" ? Math.max(0, cashReceived - total) : 0;

  const canContinue = cartItems.length > 0;
  const isInsufficientCash =
    paymentMethod === "cash" && cashReceived > 0 && cashReceived < total;

  const handleContinue = () => {
    if (canContinue) {
      setCurrentStep("customer");
    }
  };

  const handleClearCart = () => {
    clearCart();
    form.reset(getFormData());
  };

  const cartItemsEmpty = cartItems.length === 0;

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Cart Items */}
      <div className="min-h-0">
        {cartItemsEmpty && !canContinue && (
          <Empty className="h-full max-w-xs mx-auto gap-2">
            <EmptyHeader>
              <EmptyMedia variant="icon" className="size-12">
                <ShoppingCart className="size-8" />
              </EmptyMedia>
              <EmptyTitle>No hay productos en el carrito</EmptyTitle>
            </EmptyHeader>
            <EmptyDescription>
              Agrega productos al carrito para continuar con la compra.
            </EmptyDescription>
          </Empty>
        )}

        {!cartItemsEmpty && canContinue && (
          <div className="space-y-2 overflow-y-auto max-h-[240px]">
            {cartItems.map((item) => (
              <div
                key={item.product.id}
                className="flex items-center gap-3 p-3 rounded-xl bg-zinc-900/60 border border-zinc-800"
              >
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
                <div className="flex items-center gap-2">
                  <div className="flex flex-col gap-0">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() =>
                        updateQuantity(item.product.id, item.quantity + 1)
                      }
                      className="size-6 p-0 hover:bg-zinc-800"
                    >
                      <ChevronUp className="size-3 text-zinc-400" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() =>
                        updateQuantity(item.product.id, item.quantity - 1)
                      }
                      className="size-6 p-0 hover:bg-zinc-800"
                      disabled={item.quantity <= 1}
                    >
                      <ChevronDown className="size-3 text-zinc-400" />
                    </Button>
                  </div>
                  <div className="flex flex-col items-center justify-center min-w-[48px] h-10 px-3 bg-sidebar border border-border rounded-lg">
                    <span className="text-xs font-medium text-zinc-100">
                      {item.quantity}
                    </span>
                  </div>
                </div>
                <div className="text-right min-w-[80px]">
                  <p className="text-sm font-mono font-semibold">
                    ${" "}
                    {(item.product.price * item.quantity).toLocaleString(
                      "en-US",
                      {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      }
                    )}
                  </p>
                </div>
                <Button
                  size="icon"
                  variant="destructive"
                  className="size-7 shadow-red-500 shrink-0"
                  onClick={() => removeFromCart(item.product.id)}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Summary Section */}
      {!cartItemsEmpty && (
        <div className="space-y-3 pb-3">
          <div className="flex items-center justify-between">
            <span className="text-zinc-400 uppercase tracking-wider text-xs">
              Subtotal
            </span>
            <span className="font-mono text-zinc-100">
              $ {subtotal.toFixed(2)}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-zinc-400 uppercase tracking-wider text-xs">
              Descuento total
            </span>
            <span className="font-mono text-emerald-400">
              -{discountAmount.toFixed(2)}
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
              Total a pagar
            </span>
            <span className="font-mono text-zinc-100">
              $ {total.toFixed(2)}
            </span>
          </div>
        </div>
      )}

      {/* Payment Method */}
      <div className="space-y-2">
        <h3 className="text-sm ">Método de pago</h3>
        <div className="grid grid-cols-3 gap-2">
          {PAYMENT_METHODS.map((method) => {
            const Icon = method.icon;
            const isSelected = paymentMethod === method.id;

            return (
              <Button
                key={method.id}
                variant={isSelected ? "default" : "outline"}
                onClick={() => setValue("paymentMethod", method.id)}
                className={cn(
                  "h-auto flex-col gap-2 p-3 border-zinc-800",
                  isSelected &&
                    "bg-emerald-600 hover:bg-emerald-700 border-emerald-600"
                )}
                disabled={cartItems.length === 0}
              >
                <Icon strokeWidth={1.5} className="size-5" />
                <span className="text-xs font-normal leading-tight text-center">
                  {method.label}
                </span>
              </Button>
            );
          })}
        </div>
      </div>

      {/* Discount Input */}
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-zinc-300">
          Descuento a aplicar
        </h3>
        <div className="relative">
          <div className="absolute inset-y-0 start-0 flex items-center justify-center ps-3 text-zinc-500 pointer-events-none">
            <Percent className="size-4" />
          </div>
          <Input
            type="number"
            {...form.register("discountPercentage", {
              valueAsNumber: true,
              onChange: (e) =>
                setValue("discountPercentage", Number(e.target.value)),
            })}
            placeholder="0.00%"
            className="ps-9"
            step="0.01"
            min="0"
            max="100"
            disabled={cartItems.length === 0}
          />
        </div>
        {errors.discountPercentage && (
          <p className="text-sm text-red-400">
            {errors.discountPercentage.message}
          </p>
        )}
      </div>

      {/* Cash Received Input */}
      {paymentMethod === "cash" && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-zinc-300">
            Efectivo recibido
          </h3>
          <div className="relative">
            <div className="absolute inset-y-0 start-0 flex items-center justify-center ps-3 text-zinc-500 pointer-events-none">
              <Banknote className="size-4" />
            </div>
            <Input
              type="number"
              {...form.register("cashReceived", {
                valueAsNumber: true,
                onChange: (e) =>
                  setValue("cashReceived", Number(e.target.value)),
              })}
              placeholder="$ 4,800"
              className="ps-9"
              step="0.01"
              min="0"
            />
          </div>
          {errors.cashReceived && (
            <p className="text-sm text-red-400">
              {errors.cashReceived.message}
            </p>
          )}
          <div className="flex items-center gap-2 text-sm pt-1">
            <span className="text-muted-foreground">Cambio:</span>
            <span className="font-mono font-medium text-emerald-400">
              $ {change.toFixed(2)}
            </span>
          </div>
          {isInsufficientCash && (
            <div className="flex items-center gap-2 text-sm text-red-400 pt-1">
              <AlertTriangle className="size-4" />
              <span>El efectivo recibido es insuficiente</span>
            </div>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-3 pt-2 mt-auto">
        <Button
          variant="outline"
          onClick={handleClearCart}
          disabled={cartItems.length === 0}
          className="border-zinc-800 hover:bg-zinc-900"
        >
          <X className="size-3.5" />
          Cancelar
        </Button>
        <Button
          onClick={handleContinue}
          disabled={!canContinue}
          className="bg-emerald-600 hover:bg-emerald-700"
        >
          Continuar
          <ArrowRight className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}
