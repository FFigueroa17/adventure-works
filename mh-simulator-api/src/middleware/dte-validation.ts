import type { NextFunction, Request, Response } from "express";

import { validateDTEData } from "@/services/validation";

/**
 * Middleware to validate DTE request data
 */
export function validateDTERequest(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const validation = validateDTEData(req.body);

  if (!validation.isValid) {
    res.status(400).json({
      message: "Validation failed",
      errors: validation.errors,
      details: validation.errors.map(error => `${error.field}: ${error.message}`).join(", "),
    });
    return;
  }

  next();
}
