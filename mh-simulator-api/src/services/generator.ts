/**
 * Generator service for DTE control numbers and seals
 */

/**
 * Generates a random number within a range (inclusive)
 */
function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Generates a random alphanumeric character (uppercase letters and numbers)
 */
function randomAlphanumeric(): string {
  const chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  return chars[Math.floor(Math.random() * chars.length)];
}

/**
 * Pads a number with leading zeros
 */
function padWithZeros(num: number, length: number): string {
  return num.toString().padStart(length, "0");
}

/**
 * Generates a control number with format: DTE-XX-MXXXPXXX-XXXXXXXXXXXXXXX
 * - DTE: Fixed prefix
 * - XX: Random number from 01 to 99
 * - MXXX: Random number from M001 to M999
 * - PXXX: Random number from P001 to P999
 * - XXXXXXXXXXXXXXX: Random 15-digit number with leading zeros
 * 
 * Example: DTE-01-M001P001-000000000000011
 */
export function generateControlNumber(): string {
  const part1 = padWithZeros(randomInt(1, 99), 2);
  const part2 = `M${padWithZeros(randomInt(1, 999), 3)}`;
  const part3 = `P${padWithZeros(randomInt(1, 999), 3)}`;
  const part4 = padWithZeros(randomInt(0, 999999999999999), 15);

  return `DTE-${part1}-${part2}${part3}-${part4}`;
}

/**
 * Generates a seal with format: YYYYXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
 * - YYYY: Current year (4 digits)
 * - XXXX...: Random alphanumeric characters (uppercase letters and numbers)
 * - Total length: 40 characters
 * 
 * Example: 2025C8A8E2327AAD44E4A1AC04C9B1BB2738XTK8
 */
export function generateSeal(): string {
  const currentYear = new Date().getFullYear().toString();
  const remainingLength = 40 - currentYear.length;
  
  let randomPart = "";
  for (let i = 0; i < remainingLength; i++) {
    randomPart += randomAlphanumeric();
  }

  return currentYear + randomPart;
}

