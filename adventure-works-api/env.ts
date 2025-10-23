import chalk from "chalk";
// @ts-expect-error - custom-env has no type declarations
import { env as loadEnv } from "custom-env";
import * as z from "zod/v4";

process.env.APP_STAGE = process.env.APP_STAGE || "dev";

const isProduction = process.env.APP_STAGE === "production";
const isDevelopment = process.env.APP_STAGE === "dev";

// Load .env file
if (isDevelopment) {
  loadEnv();
}

// Define the schema with environment-specific requirements
const envSchema = z.object({
  // Node environment
  NODE_ENV: z
    .enum(["development", "production"])
    .default("development"),

  APP_STAGE: z.enum(["dev", "production"]).default("dev"),

  // Server
  PORT: z.coerce.number().positive().default(3000),
  HOST: z.string().default("localhost"),

  // CORS
  CORS_ORIGIN: z
    .string()
    .or(z.array(z.string()))
    .transform((val) => {
      if (typeof val === "string") {
        return val.split(",").map(origin => origin.trim());
      }
      return val;
    })
    .default([]),

  // Logging
  LOG_LEVEL: z
    .enum(["error", "warn", "info", "debug", "trace"])
    .default(isProduction ? "info" : "debug"),

  // Database
  DATABASE_URL: z.string().startsWith("postgresql://"),

  // JWT Configuration
  JWT_SECRET: z.string().min(32, "JWT_SECRET debe tener al menos 32 caracteres"),
  JWT_EXPIRES_IN: z.string().default("24h"),

  // MH Simulator API
  MH_SIMULATOR_URL: z.string().url().default("http://localhost:3001"),
});

// Type for the validated environment
export type Env = z.infer<typeof envSchema>;

// Parse and validate environment variables
// eslint-disable-next-line import/no-mutable-exports
let env: Env;

try {
  env = envSchema.parse(process.env);
}
catch (error) {
  if (error instanceof z.ZodError) {
    console.error(chalk.red("Invalid environment variables:"));
    // More detailed error messages
    error.issues.forEach((err) => {
      const path = err.path.join(".");
      console.error(`  ${path}: ${err.message}`);
    });

    process.exit(1);
  }
  throw error;
}

// Helper functions for environment checks
export const isProd = () => env.NODE_ENV === "production";
export const isDev = () => env.NODE_ENV === "development";

// Export the validated environment object
export { env };
export default env;
