import swaggerJsdoc from "swagger-jsdoc";

import { env } from "../../env.ts";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Adventure Works API",
      version: "1.0.0",
      description: "API REST para el sistema de gestión de Adventure Works. Proporciona endpoints para la gestión de usuarios, productos, inventario, roles y órdenes de venta.",
      contact: {
        name: "Creative Studio",
        email: "support@adventureworks.com",
      },
      license: {
        name: "MIT",
        url: "https://opensource.org/licenses/MIT",
      },
    },
    servers: [
      {
        url: `http://localhost:${env.PORT}`,
        description: "Servidor de desarrollo",
      },
      {
        url: `https://api.adventureworks.com`,
        description: "Servidor de producción",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Token de autenticación JWT. Incluir el token en el header Authorization como 'Bearer <token>'",
        },
      },
      schemas: {
        ErrorResponse: {
          type: "object",
          properties: {
            success: {
              type: "boolean",
              example: false,
            },
            message: {
              type: "string",
              example: "Mensaje de error descriptivo",
            },
            data: {
              type: "null",
            },
          },
          required: ["success", "message", "data"],
        },
        SuccessResponse: {
          type: "object",
          properties: {
            success: {
              type: "boolean",
              example: true,
            },
            message: {
              type: "string",
              example: "Operación realizada exitosamente",
            },
            data: {
              type: "object",
            },
          },
          required: ["success", "message", "data"],
        },
        PaginationInfo: {
          type: "object",
          properties: {
            page: {
              type: "integer",
              example: 1,
            },
            limit: {
              type: "integer",
              example: 10,
            },
            total: {
              type: "integer",
              example: 100,
            },
            totalPages: {
              type: "integer",
              example: 10,
            },
          },
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ["./src/routes/*.ts", "./src/controllers/*.ts"],
};

export const swaggerSpec = swaggerJsdoc(options);
