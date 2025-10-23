"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CreditCard,
  Banknote,
  ArrowRightLeft,
  X,
  ShoppingCart,
  ChevronUp,
  ChevronDown,
  ArrowRight,
  Percent,
  Trash2,
} from "lucide-react";
import { useSalesStore } from "../../_lib/store";
import { cn } from "@/lib/utils";
import {
  Empty,
  EmptyDescription,
  EmptyTitle,
  EmptyMedia,
  EmptyHeader,
} from "@/components/ui/empty";

export function CartSummary() {
  const cartItems = useSalesStore((state) => state.cartItems);
  const paymentMethod = useSalesStore((state) => state.paymentMethod);
  const cashReceived = useSalesStore((state) => state.cashReceived);
  const discountPercentage = useSalesStore((state) => state.discountPercentage);
  const setPaymentMethod = useSalesStore((state) => state.setPaymentMethod);
  const setCashReceived = useSalesStore((state) => state.setCashReceived);
  const setDiscountPercentage = useSalesStore(
    (state) => state.setDiscountPercentage
  );
  const removeFromCart = useSalesStore((state) => state.removeFromCart);
  const updateQuantity = useSalesStore((state) => state.updateQuantity);
  const clearCart = useSalesStore((state) => state.clearCart);
  const setCurrentStep = useSalesStore((state) => state.setCurrentStep);
  const getSubtotal = useSalesStore((state) => state.getSubtotal);
  const getDiscountAmount = useSalesStore((state) => state.getDiscountAmount);
  const getTax = useSalesStore((state) => state.getTax);
  const getTotal = useSalesStore((state) => state.getTotal);
  const getChange = useSalesStore((state) => state.getChange);

  const subtotal = getSubtotal();
  const discountAmount = getDiscountAmount();
  const tax = getTax();
  const total = getTotal();
  const change = getChange();
  const canContinue = cartItems.length > 0;

  const paymentMethods = [
    {
      id: "credit" as const,
      label: "Tarjeta de crédito",
      icon: CreditCard,
    },
    {
      id: "cash" as const,
      label: "Efectivo",
      icon: Banknote,
    },
    {
      id: "transfer" as const,
      label: "Transferencia",
      icon: ArrowRightLeft,
    },
  ];

  const handleContinue = () => {
    if (canContinue) {
      setCurrentStep("customer");
    }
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
                    {item.product.currency} {item.product.price.toFixed(2)} c/u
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
                    {item.product.currency}{" "}
                    {(item.product.price * item.quantity).toFixed(2)}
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
          {paymentMethods.map((method) => {
            const Icon = method.icon;
            const isSelected = paymentMethod === method.id;

            return (
              <Button
                key={method.id}
                variant={isSelected ? "default" : "outline"}
                onClick={() => setPaymentMethod(method.id)}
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
            value={discountPercentage || ""}
            onChange={(e) =>
              setDiscountPercentage(parseFloat(e.target.value) || 0)
            }
            placeholder="0.00%"
            className="ps-9"
            step="0.01"
            min="0"
            max="100"
            disabled={cartItems.length === 0}
          />
        </div>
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
              value={cashReceived || ""}
              onChange={(e) => setCashReceived(parseFloat(e.target.value) || 0)}
              placeholder="$ 4,800"
              className="ps-9"
              step="0.01"
              min="0"
            />
          </div>
          <div className="flex items-center gap-2 text-sm pt-1">
            <span className="text-muted-foreground">Cambio:</span>
            <span className="font-mono font-medium text-emerald-400">
              $ {change.toFixed(2)}
            </span>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-3 pt-2 mt-auto">
        <Button
          variant="outline"
          onClick={clearCart}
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
