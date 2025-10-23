/**
 * Validation service for DTE data
 */

/**
 * Validates DUI format: 8 digits, hyphen, 1 digit
 * Example: 12345678-9
 */
export function validateDUI(dui: string): boolean {
  const duiRegex = /^\d{8}-\d$/;
  return duiRegex.test(dui);
}

/**
 * Validates NIT format. Accepts two formats:
 * - Format 1: 4 digits, hyphen, 6 digits, hyphen, 3 digits, hyphen, 1 digit (e.g., 1234-567890-123-4)
 * - Format 2: Same as DUI format: 8 digits, hyphen, 1 digit (e.g., 12345678-9)
 */
export function validateNIT(nit: string): boolean {
  const nitRegex1 = /^\d{4}-\d{6}-\d{3}-\d$/;
  const nitRegex2 = /^\d{8}-\d$/;
  return nitRegex1.test(nit) || nitRegex2.test(nit);
}

/**
 * Validates email format
 */
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validates phone format. Accepts two formats:
 * - Format 1: 4 digits, hyphen, 4 digits (e.g., 2222-3333)
 * - Format 2: 8 digits without hyphen (e.g., 22223333)
 */
export function validatePhone(phone: string): boolean {
  const phoneRegex1 = /^\d{4}-\d{4}$/;
  const phoneRegex2 = /^\d{8}$/;
  return phoneRegex1.test(phone) || phoneRegex2.test(phone);
}

/**
 * Validates all required fields for DTE
 */
export function validateDTEData(data: any): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Check required fields
  if (!data.customer) errors.push("customer is required");
  if (!data.customerEmail) errors.push("customerEmail is required");
  if (!data.customerAddress) errors.push("customerAddress is required");
  if (!data.customerDui) errors.push("customerDui is required");
  if (!data.customerPhone) errors.push("customerPhone is required");
  if (!data.customerNit) errors.push("customerNit is required");
  if (!data.payMethod) errors.push("payMethod is required");

  // Validate formats if fields exist
  if (data.customerEmail && !validateEmail(data.customerEmail)) {
    errors.push("customerEmail has invalid format");
  }

  if (data.customerDui && !validateDUI(data.customerDui)) {
    errors.push("customerDui has invalid format (expected: 8 digits, hyphen, 1 digit)");
  }

  if (data.customerNit && !validateNIT(data.customerNit)) {
    errors.push("customerNit has invalid format (expected: XXXX-XXXXXX-XXX-X or XXXXXXXX-X)");
  }

  if (data.customerPhone && !validatePhone(data.customerPhone)) {
    errors.push("customerPhone has invalid format (expected: XXXX-XXXX or XXXXXXXX)");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

