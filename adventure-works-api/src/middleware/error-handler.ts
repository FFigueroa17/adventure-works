import type { NextFunction, Request, Response } from "express";

import env from "../../env.ts";

export type CustomError = {
  status?: number;
  code?: string;
} & Error;

export function errorHandler(
  err: CustomError,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  env.LOG_LEVEL === "error" && console.log(
    "[ERROR_HANDLER]",
    err.stack ?? "Unknown error",
  );

  // Default error
  let status = err.status || 500;
  let message = err.message || "Internal Server Error";

  // Handle specific error types
  if (err.name === "ValidationError") {
    status = 400;
    message = "Validation Error";
  }

  if (err.name === "UnauthorizedError") {
    status = 401;
    message = "Unauthorized";
  }

  res.status(status).json({
    error: message,
    ...(env.APP_STAGE === "dev" && {
      stack: err.stack,
      details: err.message,
    }),
  });
}

export function notFound(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  const error = new Error(`Not found - ${req.originalUrl}`) as CustomError;
  error.status = 404;
  next(error);
}
