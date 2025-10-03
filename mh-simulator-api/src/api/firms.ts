import express from "express";

import type DataResponse from "@/interfaces/data-response";
import type { CreateFirmRequest, UpdateFirmRequest } from "@/interfaces/firm";
import type { Firm } from "prisma";

import { dbService } from "@/services/database";

const router = express.Router();

/**
 * GET /api/v1/firms
 *
 * Retrieves all active medical firms with their validation rules.
 * Supports pagination via query parameters.
 *
 * @example
 * GET /api/v1/firms?skip=0&take=10
 */
router.get<object, DataResponse<Firm[]>>("/", async (req, res) => {
  try {
    const skip = req.query.skip
      ? Number.parseInt(req.query.skip as string, 10)
      : undefined;
    const take = req.query.take
      ? Number.parseInt(req.query.take as string, 10)
      : undefined;

    const firms = await dbService.firms.findAll({ skip, take });

    res.json({
      message: "Firms retrieved successfully",
      data: firms,
    });
  } catch (error) {
    console.error("Error fetching firms:", error);
    res.status(500).json({
      message: error instanceof Error ? error.message : "Internal server error",
      data: [],
    });
  }
});

/**
 * GET /api/v1/firms/:id
 *
 * Retrieves a specific firm by ID with validation rules and recent validations.
 *
 * @param id - Firm UUID
 * @example
 * GET /api/v1/firms/123e4567-e89b-12d3-a456-426614174000
 */
router.get<{ id: string }, DataResponse<Firm | null>>(
  "/:id",
  async (req, res) => {
    try {
      const { id } = req.params;

      const firm = await dbService.firms.findById(id);

      if (!firm) {
        res.status(404).json({
          message: "Firm not found",
          data: null,
        });
        return;
      }

      res.json({
        message: "Firm retrieved successfully",
        data: firm,
      });
    } catch (error) {
      console.error("Error fetching firm:", error);
      res.status(500).json({
        message:
          error instanceof Error ? error.message : "Internal server error",
        data: null,
      });
    }
  }
);

/**
 * GET /api/v1/firms/code/:code
 *
 * Retrieves a firm by its unique code.
 *
 * @param code - Firm code
 * @example
 * GET /api/v1/firms/code/MEDFIRM001
 */
router.get<{ code: string }, DataResponse<Firm | null>>(
  "/code/:code",
  async (req, res) => {
    try {
      const { code } = req.params;

      const firm = await dbService.firms.findByCode(code);

      if (!firm) {
        res.status(404).json({
          message: "Firm not found",
          data: null,
        });
        return;
      }

      res.json({
        message: "Firm retrieved successfully",
        data: firm,
      });
    } catch (error) {
      console.error("Error fetching firm by code:", error);
      res.status(500).json({
        message:
          error instanceof Error ? error.message : "Internal server error",
        data: null,
      });
    }
  }
);

/**
 * POST /api/v1/firms
 *
 * Creates a new medical firm.
 *
 * @example
 * POST /api/v1/firms
 * {
 *   "name": "Medical Firm Inc",
 *   "code": "MEDFIRM001",
 *   "description": "Leading medical validation firm"
 * }
 */
router.post<object, DataResponse<Firm>, CreateFirmRequest>(
  "/",
  async (req, res) => {
    try {
      const { name, code, description } = req.body;

      // Validate required fields
      if (!name || !code) {
        res.status(400).json({
          message: "Name and code are required",
          data: null as any,
        });
        return;
      }

      const firm = await dbService.firms.create({
        name,
        code,
        description,
      });

      res.status(201).json({
        message: "Firm created successfully",
        data: firm,
      });
    } catch (error) {
      console.error("Error creating firm:", error);
      res.status(500).json({
        message:
          error instanceof Error ? error.message : "Internal server error",
        data: null as any,
      });
    }
  }
);

/**
 * PUT /api/v1/firms/:id
 *
 * Updates an existing firm.
 *
 * @param id - Firm UUID
 * @example
 * PUT /api/v1/firms/123e4567-e89b-12d3-a456-426614174000
 * {
 *   "name": "Updated Medical Firm Inc",
 *   "description": "Updated description"
 * }
 */
router.put<{ id: string }, DataResponse<Firm>, UpdateFirmRequest>(
  "/:id",
  async (req, res) => {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const firm = await dbService.firms.update(id, updateData);

      res.json({
        message: "Firm updated successfully",
        data: firm,
      });
    } catch (error) {
      console.error("Error updating firm:", error);
      res.status(500).json({
        message:
          error instanceof Error ? error.message : "Internal server error",
        data: null as any,
      });
    }
  }
);

export default router;
