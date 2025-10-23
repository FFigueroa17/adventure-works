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
  const emailRegex = /^[\w.+-]+@[\w-]+\.[\w.-]+$/;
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
 * Only payMethod is required, all other fields are optional but will be validated if provided
 */
export function validateDTEData(data: any): { isValid: boolean; errors: { field: string; message: string }[] } {
  const errors: { field: string; message: string }[] = [];

  // Only payMethod is required
  if (!data.payMethod || data.payMethod.trim() === "") {
    errors.push({
      field: "payMethod",
      message: "payMethod is required and cannot be empty",
    });
  }

  // Validate formats only if fields are provided and not empty
  if (data.customerEmail && data.customerEmail.trim() !== "" && !validateEmail(data.customerEmail)) {
    errors.push({
      field: "customerEmail",
      message: "Invalid email format",
    });
  }

  if (data.customerDui && data.customerDui.trim() !== "" && !validateDUI(data.customerDui)) {
    errors.push({
      field: "customerDui",
      message: "Invalid DUI format (expected: 8 digits, hyphen, 1 digit, e.g., 12345678-9)",
    });
  }

  if (data.customerNit && data.customerNit.trim() !== "" && !validateNIT(data.customerNit)) {
    errors.push({
      field: "customerNit",
      message: "Invalid NIT format (expected: XXXX-XXXXXX-XXX-X or XXXXXXXX-X)",
    });
  }

  if (data.customerPhone && data.customerPhone.trim() !== "" && !validatePhone(data.customerPhone)) {
    errors.push({
      field: "customerPhone",
      message: "Invalid phone format (expected: XXXX-XXXX or XXXXXXXX)",
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
