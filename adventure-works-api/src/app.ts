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
import swaggerUi from "swagger-ui-express";

import { env } from "../env.ts";
import { swaggerSpec } from "./config/swagger.ts";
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
 * @swagger
 * /health:
 *   get:
 *     summary: Verificar estado del servicio
 *     description: Endpoint de salud para verificar que la API está funcionando correctamente
 *     tags: [Sistema]
 *     responses:
 *       200:
 *         description: Servicio funcionando correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: "OK"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                   example: "2024-01-01T00:00:00.000Z"
 *                 service:
 *                   type: string
 *                   example: "Adventure Works API"
 *               required:
 *                 - status
 *                 - timestamp
 *                 - service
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
 * Swagger documentation.
 * Serves the API documentation at /api-docs endpoint.
 */
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: ".swagger-ui .topbar { display: none }",
  customSiteTitle: "Adventure Works API Documentation",
}));

/**
 * @swagger
 * /api-docs-json:
 *   get:
 *     summary: Obtener especificación OpenAPI en formato JSON
 *     description: Endpoint para descargar la especificación completa de la API en formato JSON
 *     tags: [Sistema]
 *     responses:
 *       200:
 *         description: Especificación OpenAPI en formato JSON
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               description: Especificación OpenAPI 3.0 completa
 */
app.get("/api-docs-json", (req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.json(swaggerSpec);
});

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
