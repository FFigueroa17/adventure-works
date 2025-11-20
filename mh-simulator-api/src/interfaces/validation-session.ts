/**
 * Interface for validation session creation request
 */
export type CreateValidationSessionRequest = {
  /**
   *  Firm ID that owns this session
   */
  firmId: string;
  /**
   *  Optional session name
   */
  sessionName?: string;
};

/**
 * Interface for validation session update request
 */
export type UpdateValidationSessionRequest = {
  /**
   *  Optional session name
   */
  sessionName?: string;
  /**
   *  Session status
   */
  status?: string;
};

/**
 * Interface for adding files to validation session
 */
export type AddFilesToSessionRequest = {
  /**
   *  Session ID
   */
  sessionId: string;
  /**
   *  Array of file IDs to add to session
   */
  fileIds: string[];
};

/**
 * Interface for validation session response
 */
export type ValidationSessionResponse = {
  /**
   *  Session ID
   */
  id: string;
  /**
   *  Firm ID
   */
  firmId: string;
  /**
   *  Session name
   */
  sessionName?: string;
  /**
   *  Session status
   */
  status: string;
  /**
   *  Session start time
   */
  startedAt: Date;
  /**
   *  Session completion time
   */
  completedAt?: Date;
  /**
   *  Number of files in session
   */
  fileCount: number;
  /**
   *  Number of completed validations
   */
  completedValidations: number;
  /**
   *  Number of failed validations
   */
  failedValidations: number;
};
