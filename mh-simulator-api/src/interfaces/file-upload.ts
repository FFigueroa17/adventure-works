import type { Buffer } from "node:buffer";

/**
 * Interface for file upload request
 */
export type FileUploadRequest = {
  /*
   Original file name
  */
  fileName: string;
  /*
   File content as base64 string or buffer
  */
  fileContent: string | Buffer;
  /*
   MIME type of the file
  */
  mimeType: string;
  /*
   File size in bytes
  */
  fileSize: number;
};

/**
 * Interface for file upload response
 */
export type FileUploadResponse = {
  /*
   Unique file identifier
  */
  fileId: string;
  /*
   File name
  */
  fileName: string;
  /*
   File status
  */
  status: string;
  /*
   Upload timestamp
  */
  uploadedAt: Date;
};

/**
 * Interface for file validation request
 */
export type FileValidationRequest = {
  /*
   File ID to validate
  */
  fileId: string;
  /*
   Firm ID that will perform validation
  */
  firmId: string;
  /*
   Optional validation session ID
  */
  sessionId?: string;
};

/**
 * Interface for file validation response
 */
export type FileValidationResponse = {
  /**
   *  Validation ID
   */
  validationId: string;
  /**
   *  File ID
   */
  fileId: string;
  /*
   Firm ID
  */
  firmId: string;
  /**
   *  Validation status
   */
  status: string;
  /**
   *  Validation result details
   */
  validatedAt?: Date;
};
