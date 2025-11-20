/**
 * Interface for firm creation request
 */
export type CreateFirmRequest = {
  /**
   *  Firm name
   */
  name: string;
  /**
   *  Firm identifier code
   */
  code: string;
  /**
   *  Optional firm description
   */
  description?: string;
};

/**
 * Interface for firm update request
 */
export type UpdateFirmRequest = {
  /**
   *  Firm name
   */
  name?: string;
  /**
   *  Firm identifier code
   */
  code?: string;
  /**
   *  Optional firm description
   */
  description?: string;
  /**
   *  Whether the firm is active
   */
  isActive?: boolean;
};

/**
 * Interface for validation rule creation request
 */
export type CreateValidationRuleRequest = {
  /**
   *  Firm ID that owns this rule
   */
  firmId: string;
  /**
   *  Rule name/description
   */
  name: string;
  /**
   *  Type of validation
   */
  ruleType: string;
  /**
   *  Rule-specific parameters
   */
  parameters: Record<string, unknown>;
};

/**
 * Interface for validation rule update request
 */
export type UpdateValidationRuleRequest = {
  /**
   *  Rule name/description
   */
  name?: string;
  /**
   *  Type of validation
   */
  ruleType?: string;
  /**
   *  Rule-specific parameters
   */
  parameters?: Record<string, unknown>;
  /**
   *  Whether the rule is active
   */
  isActive?: boolean;
};
