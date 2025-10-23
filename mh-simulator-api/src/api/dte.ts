import express from "express";

import type { DTERequest, DTEResponse } from "@/interfaces/dte";

import { validateDTERequest } from "@/middleware/dte-validation";
import { generateControlNumber, generateSeal } from "@/services/generator";

const router = express.Router();

/**
 * POST /api/v1/dte
 *
 * Creates a DTE (Documento Tributario Electrónico) with validation.
 * Validates customer information and generates control number and seal.
 *
 * @example
 * POST /api/v1/dte
 * {
 *   "customer": "Juan Pérez",
 *   "customerEmail": "juan.perez@example.com",
 *   "customerAddress": "Col. San Benito, San Salvador",
 *   "customerDui": "12345678-9",
 *   "customerPhone": "2222-3333",
 *   "customerNit": "1234-567890-123-4",
 *   "payMethod": "CASH"
 * }
 */
router.post<object, DTEResponse, DTERequest>(
  "/",
  validateDTERequest,
  async (req, res) => {
    try {
      const {
        customer,
        customerEmail,
        customerAddress,
        customerDui,
        customerPhone,
        customerNit,
        payMethod,
      } = req.body;

      // Generate control number and seal
      const num_control = generateControlNumber();
      const seal = generateSeal();

      // Return response with generated values
      res.status(200).json({
        customer,
        customerEmail,
        customerAddress,
        customerDui,
        customerPhone,
        customerNit,
        payMethod,
        num_control,
        seal,
      });
    } catch (error) {
      console.error("Error creating DTE:", error);
      res.status(500).json({} as any);
    }
  }
);

export default router;

