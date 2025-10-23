import { useSalesStore } from "./store";
import { PAYMENT_METHODS, DOCUMENT_TYPES } from "./constants";
import { useShallow } from "zustand/react/shallow";

export function useSalesData() {
  const state = useSalesStore(
    useShallow((state) => ({
      cartItems: state.cartItems,
      paymentMethod: state.paymentMethod,
      customerData: state.customerData,
      currentStep: state.currentStep,
      error: state.error,
    }))
  );

  const computed = useSalesStore(
    useShallow((state) => ({
      subtotal: state.getSubtotal(),
      discountAmount: state.getDiscountAmount(),
      tax: state.getTax(),
      total: state.getTotal(),
      change: state.getChange(),
    }))
  );

  const actions = useSalesStore(
    useShallow((state) => ({
      setCurrentStep: state.setCurrentStep,
      setError: state.setError,
      addToCart: state.addToCart,
      removeFromCart: state.removeFromCart,
      updateQuantity: state.updateQuantity,
      clearCart: state.clearCart,
      setPaymentMethod: state.setPaymentMethod,
      setCashReceived: state.setCashReceived,
      setDiscountPercentage: state.setDiscountPercentage,
      setCustomerData: state.setCustomerData,
    }))
  );

  /**
   * Derived data
   */
  const selectedPaymentMethod = PAYMENT_METHODS.find(
    (method) => method.id === state.paymentMethod
  );

  const selectedDocumentType = DOCUMENT_TYPES.find(
    (type) => type.id === state.customerData?.documentType
  );

  const hasCustomerData = Boolean(
    state.customerData?.fullName &&
      state.customerData?.phone &&
      state.customerData?.dui &&
      state.customerData?.email &&
      state.customerData?.address
  );

  return {
    ...state,
    ...computed,
    ...actions,
    selectedPaymentMethod,
    selectedDocumentType,
    hasCustomerData,
  };
}
