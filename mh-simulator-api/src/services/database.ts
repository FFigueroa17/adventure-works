import { prisma } from "@/lib/prisma";

/**
 * Database service layer for Medical History (MH) Simulator API
 *
 * This module provides high-level database operations for the MH simulator,
 * including firm management, file handling, validation rules, and validation sessions.
 *
 * @example
 * ```typescript
 * import { dbService } from './services/database.js';
 *
 * const firms = await dbService.firms.findAll();
 * const file = await dbService.files.findById('uuid');
 * ```
 */
export const dbService = {
  /**
   * Firm-related database operations
   */
  firms: {
    /**
     * Find all active firms with optional pagination
     * @param options - Pagination and filtering options
     * @param options.skip - Number of firms to skip
     * @param options.take - Number of firms to take
     * @returns Promise resolving to array of firms
     */
    async findAll(options?: { skip?: number; take?: number }) {
      return prisma.firm.findMany({
        where: { isActive: true },
        skip: options?.skip,
        take: options?.take,
        include: {
          validationRules: {
            where: { isActive: true },
            select: {
              id: true,
              name: true,
              ruleType: true,
              createdAt: true,
            },
          },
          _count: {
            select: {
              fileValidations: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      });
    },

    /**
     * Find a firm by ID
     * @param id - Firm UUID
     * @returns Promise resolving to firm with validation rules or null
     */
    async findById(id: string) {
      return prisma.firm.findUnique({
        where: { id },
        include: {
          validationRules: {
            where: { isActive: true },
            orderBy: {
              createdAt: "desc",
            },
          },
          fileValidations: {
            include: {
              file: {
                select: {
                  id: true,
                  fileName: true,
                  status: true,
                  uploadedAt: true,
                },
              },
              rule: {
                select: {
                  id: true,
                  name: true,
                  ruleType: true,
                },
              },
            },
            orderBy: {
              createdAt: "desc",
            },
            take: 10, // Limit recent validations
          },
        },
      });
    },

    /**
     * Find a firm by code
     * @param code - Firm code
     * @returns Promise resolving to firm or null
     */
    async findByCode(code: string) {
      return prisma.firm.findUnique({
        where: { code },
        include: {
          validationRules: {
            where: { isActive: true },
          },
        },
      });
    },

    /**
     * Create a new firm
     * @param data - Firm data
     * @param data.name - Firm name
     * @param data.code - Firm identifier code
     * @param data.description - Optional firm description
     * @returns Promise resolving to created firm
     */
    async create(data: { name: string; code: string; description?: string }) {
      return prisma.firm.create({
        data,
        include: {
          validationRules: true,
        },
      });
    },

    /**
     * Update a firm
     * @param id - Firm UUID
     * @param data - Firm update data
     * @returns Promise resolving to updated firm
     */
    async update(
      id: string,
      data: {
        name?: string;
        code?: string;
        description?: string;
        isActive?: boolean;
      }
    ) {
      return prisma.firm.update({
        where: { id },
        data,
        include: {
          validationRules: {
            where: { isActive: true },
          },
        },
      });
    },
  },

  /**
   * Medical file-related database operations
   */
  files: {
    /**
     * Find all files with optional pagination
     * @param options - Pagination and filtering options
     * @param options.skip - Number of files to skip
     * @param options.take - Number of files to take
     * @param options.status - Filter by file status
     * @returns Promise resolving to array of files with validations
     */
    async findAll(options?: { skip?: number; take?: number; status?: string }) {
      return prisma.medicalFile.findMany({
        where: options?.status ? { status: options.status } : undefined,
        skip: options?.skip,
        take: options?.take,
        include: {
          validations: {
            include: {
              firm: {
                select: {
                  id: true,
                  name: true,
                  code: true,
                },
              },
              rule: {
                select: {
                  id: true,
                  name: true,
                  ruleType: true,
                },
              },
            },
          },
        },
        orderBy: {
          uploadedAt: "desc",
        },
      });
    },

    /**
     * Find a file by ID
     * @param id - File UUID
     * @returns Promise resolving to file with validations or null
     */
    async findById(id: string) {
      return prisma.medicalFile.findUnique({
        where: { id },
        include: {
          validations: {
            include: {
              firm: {
                select: {
                  id: true,
                  name: true,
                  code: true,
                },
              },
              rule: {
                select: {
                  id: true,
                  name: true,
                  ruleType: true,
                },
              },
            },
            orderBy: {
              createdAt: "desc",
            },
          },
        },
      });
    },

    /**
     * Create a new medical file
     * @param data - File data
     * @param data.fileName - Original file name
     * @param data.filePath - Path to stored file
     * @param data.fileSize - File size in bytes
     * @param data.mimeType - MIME type
     * @param data.checksum - File checksum
     * @returns Promise resolving to created file
     */
    async create(data: {
      fileName: string;
      filePath: string;
      fileSize: number;
      mimeType: string;
      checksum: string;
    }) {
      return prisma.medicalFile.create({
        data,
        include: {
          validations: true,
        },
      });
    },

    /**
     * Update file status
     * @param id - File UUID
     * @param status - New file status
     * @param processedAt - Optional processing timestamp
     * @returns Promise resolving to updated file
     */
    async updateStatus(id: string, status: string, processedAt?: Date) {
      return prisma.medicalFile.update({
        where: { id },
        data: {
          status,
          processedAt,
        },
      });
    },
  },

  /**
   * Validation rule-related database operations
   */
  validationRules: {
    /**
     * Find all validation rules for a firm
     * @param firmId - Firm UUID
     * @param options - Optional filtering options
     * @returns Promise resolving to array of validation rules
     */
    async findByFirm(firmId: string, options?: { activeOnly?: boolean }) {
      return prisma.validationRule.findMany({
        where: {
          firmId,
          ...(options?.activeOnly ? { isActive: true } : {}),
        },
        include: {
          firm: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
          _count: {
            select: {
              validations: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      });
    },

    /**
     * Find a validation rule by ID
     * @param id - Rule UUID
     * @returns Promise resolving to validation rule or null
     */
    async findById(id: string) {
      return prisma.validationRule.findUnique({
        where: { id },
        include: {
          firm: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
          validations: {
            include: {
              file: {
                select: {
                  id: true,
                  fileName: true,
                  status: true,
                },
              },
            },
            orderBy: {
              createdAt: "desc",
            },
            take: 10, // Limit recent validations
          },
        },
      });
    },

    /**
     * Create a new validation rule
     * @param data - Rule data
     * @param data.firmId - Firm UUID
     * @param data.name - Rule name
     * @param data.ruleType - Rule type
     * @param data.parameters - Rule parameters
     * @returns Promise resolving to created rule
     */
    async create(data: {
      firmId: string;
      name: string;
      ruleType: string;
      parameters: Record<string, unknown>;
    }) {
      return prisma.validationRule.create({
        data,
        include: {
          firm: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
        },
      });
    },

    /**
     * Update a validation rule
     * @param id - Rule UUID
     * @param data - Rule update data
     * @returns Promise resolving to updated rule
     */
    async update(
      id: string,
      data: {
        name?: string;
        ruleType?: string;
        parameters?: Record<string, unknown>;
        isActive?: boolean;
      }
    ) {
      return prisma.validationRule.update({
        where: { id },
        data,
        include: {
          firm: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
        },
      });
    },
  },

  /**
   * File validation-related database operations
   */
  validations: {
    /**
     * Find all validations with optional filtering
     * @param options - Filtering options
     * @param options.fileId - Filter by file ID
     * @param options.firmId - Filter by firm ID
     * @param options.status - Filter by validation status
     * @param options.skip - Number of validations to skip
     * @param options.take - Number of validations to take
     * @returns Promise resolving to array of validations
     */
    async findAll(options?: {
      fileId?: string;
      firmId?: string;
      status?: string;
      skip?: number;
      take?: number;
    }) {
      return prisma.fileValidation.findMany({
        where: {
          ...(options?.fileId ? { fileId: options.fileId } : {}),
          ...(options?.firmId ? { firmId: options.firmId } : {}),
          ...(options?.status ? { status: options.status } : {}),
        },
        skip: options?.skip,
        take: options?.take,
        include: {
          file: {
            select: {
              id: true,
              fileName: true,
              status: true,
              uploadedAt: true,
            },
          },
          firm: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
          rule: {
            select: {
              id: true,
              name: true,
              ruleType: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      });
    },

    /**
     * Find a validation by ID
     * @param id - Validation UUID
     * @returns Promise resolving to validation or null
     */
    async findById(id: string) {
      return prisma.fileValidation.findUnique({
        where: { id },
        include: {
          file: true,
          firm: true,
          rule: true,
        },
      });
    },

    /**
     * Create a new file validation
     * @param data - Validation data
     * @param data.fileId - File UUID
     * @param data.firmId - Firm UUID
     * @param data.ruleId - Rule UUID
     * @returns Promise resolving to created validation
     */
    async create(data: { fileId: string; firmId: string; ruleId: string }) {
      return prisma.fileValidation.create({
        data,
        include: {
          file: {
            select: {
              id: true,
              fileName: true,
              status: true,
            },
          },
          firm: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
          rule: {
            select: {
              id: true,
              name: true,
              ruleType: true,
            },
          },
        },
      });
    },

    /**
     * Update validation result
     * @param id - Validation UUID
     * @param data - Validation result data
     * @param data.status - Validation status
     * @param data.result - Validation result details
     * @param data.errorMessage - Error message if failed
     * @returns Promise resolving to updated validation
     */
    async updateResult(
      id: string,
      data: {
        status: string;
        result?: Record<string, unknown>;
        errorMessage?: string;
      }
    ) {
      return prisma.fileValidation.update({
        where: { id },
        data: {
          ...data,
          validatedAt: new Date(),
        },
        include: {
          file: {
            select: {
              id: true,
              fileName: true,
              status: true,
            },
          },
          firm: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
          rule: {
            select: {
              id: true,
              name: true,
              ruleType: true,
            },
          },
        },
      });
    },
  },

  /**
   * Validation session-related database operations
   */
  sessions: {
    /**
     * Find all validation sessions for a firm
     * @param firmId - Firm UUID
     * @param options - Optional filtering options
     * @returns Promise resolving to array of validation sessions
     */
    async findByFirm(
      firmId: string,
      options?: {
        status?: string;
        skip?: number;
        take?: number;
      }
    ) {
      return prisma.validationSession.findMany({
        where: {
          firmId,
          ...(options?.status ? { status: options.status } : {}),
        },
        skip: options?.skip,
        take: options?.take,
        include: {
          firm: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
        },
        orderBy: {
          startedAt: "desc",
        },
      });
    },

    /**
     * Find a validation session by ID
     * @param id - Session UUID
     * @returns Promise resolving to validation session or null
     */
    async findById(id: string) {
      return prisma.validationSession.findUnique({
        where: { id },
        include: {
          firm: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
        },
      });
    },

    /**
     * Create a new validation session
     * @param data - Session data
     * @param data.firmId - Firm UUID
     * @param data.sessionName - Optional session name
     * @returns Promise resolving to created session
     */
    async create(data: { firmId: string; sessionName?: string }) {
      return prisma.validationSession.create({
        data,
        include: {
          firm: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
        },
      });
    },

    /**
     * Update validation session status
     * @param id - Session UUID
     * @param status - New session status
     * @param completedAt - Optional completion timestamp
     * @returns Promise resolving to updated session
     */
    async updateStatus(id: string, status: string, completedAt?: Date) {
      return prisma.validationSession.update({
        where: { id },
        data: {
          status,
          completedAt,
        },
        include: {
          firm: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
        },
      });
    },
  },
};
