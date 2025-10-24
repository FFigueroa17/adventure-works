import { create } from "zustand";
import { CartItem, PaymentMethod, SalesStep, CustomerData } from "./types";
import { TAX_RATE } from "./constants";
import { CartFormData } from "./cart-form-schema";
import { Product } from "@/app/pos/products/_lib/schema";
import type { CreateSaleResponseData } from "./mutations";

interface SalesStore {
  // Cart state
  cartItems: CartItem[];

  // Payment state
  paymentMethod: PaymentMethod;
  cashReceived: number;
  discountPercentage: number;

  // Customer data
  customerData: CustomerData | null;

  // Step management
  currentStep: SalesStep;
  error: Error | null;
  lastSale: CreateSaleResponseData | null;

  // PDF generation state
  pdfRetryCount: number;

  // Cart actions
  addToCart: (product: Product, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;

  // Payment actions
  setPaymentMethod: (method: PaymentMethod) => void;
  setCashReceived: (amount: number) => void;
  setDiscountPercentage: (percentage: number) => void;

  // Form sync actions
  updateFormData: (data: Partial<CartFormData>) => void;
  getFormData: () => CartFormData;

  // Customer actions
  setCustomerData: (data: CustomerData) => void;

  // Step actions
  setCurrentStep: (step: SalesStep) => void;
  setError: (error: Error | null) => void;
  setLastSale: (data: CreateSaleResponseData | null) => void;

  // PDF retry actions
  incrementPdfRetryCount: () => void;
  resetPdfRetryCount: () => void;

  // Computed values
  getSubtotal: () => number;
  getDiscountAmount: () => number;
  getTax: () => number;
  getTotal: () => number;
  getChange: () => number;
}

export const useSalesStore = create<SalesStore>((set, get) => ({
  // Initial state
  cartItems: [],
  paymentMethod: "credit",
  cashReceived: 0,
  discountPercentage: 0,
  customerData: null,
  currentStep: "cart",
  error: null,
  lastSale: null,
  pdfRetryCount: 0,

  // Cart actions
  addToCart: (product, quantity) => {
    set((state) => {
      const existingItem = state.cartItems.find(
        (item) => item.product.id === product.id
      );

      if (existingItem) {
        return {
          cartItems: state.cartItems.map((item) =>
            item.product.id === product.id
              ? { ...item, quantity: item.quantity + quantity }
              : item
          ),
        };
      }

      return {
        cartItems: [...state.cartItems, { product, quantity }],
      };
    });
  },

  removeFromCart: (productId) => {
    set((state) => ({
      cartItems: state.cartItems.filter(
        (item) => item.product.id !== productId
      ),
    }));
  },

  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) {
      get().removeFromCart(productId);
      return;
    }

    set((state) => ({
      cartItems: state.cartItems.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      ),
    }));
  },

  clearCart: () => {
    set({
      cartItems: [],
      paymentMethod: "credit",
      cashReceived: 0,
      customerData: null,
      currentStep: "cart",
      error: null,
      lastSale: null,
      pdfRetryCount: 0,
    });
  },

  // Payment actions
  setPaymentMethod: (method) => {
    set({ paymentMethod: method, cashReceived: 0 });
  },

  setCashReceived: (amount) => {
    set({ cashReceived: amount });
  },

  setDiscountPercentage: (percentage) => {
    set({ discountPercentage: Math.max(0, Math.min(100, percentage)) });
  },

  // Form sync actions
  updateFormData: (data) => {
    set((state) => ({
      ...state,
      ...data,
      // Reset cash received when payment method changes
      ...(data.paymentMethod &&
        data.paymentMethod !== state.paymentMethod && {
          cashReceived: 0,
        }),
    }));
  },

  getFormData: () => {
    const { paymentMethod, discountPercentage, cashReceived } = get();
    return {
      paymentMethod,
      discountPercentage,
      cashReceived,
    };
  },

  // Customer actions
  setCustomerData: (data) => {
    set({ customerData: data });
  },

  // Step actions
  setCurrentStep: (step) => {
    set({ currentStep: step });
  },

  setError: (error) => {
    set({ error });
  },

  setLastSale: (data) => {
    set({ lastSale: data });
  },

  // PDF retry actions
  incrementPdfRetryCount: () => {
    set((state) => ({ pdfRetryCount: state.pdfRetryCount + 1 }));
  },

  resetPdfRetryCount: () => {
    set({ pdfRetryCount: 0 });
  },

  // Computed values
  getSubtotal: () => {
    const { cartItems } = get();
    return cartItems.reduce(
      (total, item) => total + item.product.price * item.quantity,
      0
    );
  },

  getDiscountAmount: () => {
    const { discountPercentage } = get();
    const subtotal = get().getSubtotal();
    return (subtotal * discountPercentage) / 100;
  },

  getTax: () => {
    const subtotal = get().getSubtotal();
    const discount = get().getDiscountAmount();
    return (subtotal - discount) * TAX_RATE;
  },

  getTotal: () => {
    const subtotal = get().getSubtotal();
    const discount = get().getDiscountAmount();
    const tax = get().getTax();
    return subtotal - discount + tax;
  },

  getChange: () => {
    const { paymentMethod, cashReceived } = get();
    if (paymentMethod !== "cash") return 0;
    const total = get().getTotal();
    return Math.max(0, cashReceived - total);
  },
}));
