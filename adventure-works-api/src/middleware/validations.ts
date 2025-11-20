import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";

import { ZodError } from "zod";

/**
 * Validates req.body against the provided Zod schema.
 * Responds 400 if validation fails, otherwise calls next().
 *
 * @param schema - Zod schema to validate request body.
 */
export function validateBody(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    }
    catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({
          error: "Validation failed",
          details: error.issues.map(err => ({
            field: err.path.join("."),
            message: err.message,
          })),
        });
        return;
      }
      next(error);
    }
  };
}

/**
 * Validates req.params against the provided Zod schema.
 * Responds 400 if validation fails, otherwise calls next().
 *
 * @param schema - Zod schema to validate route params.
 */
export function validateParams(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse(req.params);
      next();
    }
    catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({
          error: "Invalid parameters",
          details: error.issues.map(err => ({
            field: err.path.join("."),
            message: err.message,
          })),
        });
        return;
      }
      next(error);
    }
  };
}

/**
 * Validates req.query against the provided Zod schema.
 * Responds 400 if validation fails, otherwise calls next().
 *
 * @param schema - Zod schema to validate query string.
 */
export function validateQuery(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse(req.query);
      next();
    }
    catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({
          error: "Invalid query parameters",
          details: error.issues.map(err => ({
            field: err.path.join("."),
            message: err.message,
          })),
        });
        return;
      }
      next(error);
    }
  };
}
