/**
 * Main Express application setup for Adventure Works API.
 *
 * This file configures and exports the Express app instance,
 * including middleware for security, logging, CORS, request parsing,
 * health checks, and error handling.
 */
import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";

import { env } from "../env.ts";
import { errorHandler, notFound } from "./middleware/error-handler.ts";
import router from "./routes/index.ts";

// Create a new Express application instance
const app = express();

/**
 * HTTP request logger middleware.
 * Uses 'dev' format for concise colored output.
 */
app.use(morgan("dev"));

/**
 * Security middleware.
 * Sets various HTTP headers to help protect the app.
 */
app.use(helmet());

/**
 * CORS middleware.
 * Allows cross-origin requests from the specified origin and supports credentials.
 */
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
  }),
);

/**
 * Middleware to parse incoming JSON requests.
 */
app.use(express.json());

/**
 * Middleware to parse URL-encoded request bodies.
 * 'extended: true' allows for rich objects and arrays to be encoded.
 */
app.use(express.urlencoded({ extended: true }));

/**
 * Health check endpoint.
 *
 * @route GET /health
 * @returns {object} 200 - Service status, timestamp, and name.
 *
 * Example response:
 * {
 *   "status": "OK",
 *   "timestamp": "2024-01-01T00:00:00.000Z",
 *   "service": "Adventure Works API"
 * }
 */
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    timestamp: new Date().toISOString(),
    service: "Adventure Works API",
  });
});

/**
 * Routes.
 */
app.use("/api", router);

/**
 * Middleware to handle 404 Not Found errors.
 * Should be placed after all valid routes.
 */
app.use(notFound);

/**
 * Centralized error handling middleware.
 * Handles all errors thrown in the app and returns a consistent error response.
 */
app.use(errorHandler);

// Export the app instance for use in the server entry point and testing
export { app };
export default app;
