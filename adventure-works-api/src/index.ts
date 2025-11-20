/**
 * Entry point for the Adventure Works API server.
 *
 * This file starts the Express application and listens on the configured port.
 * It also handles server startup errors, such as port conflicts, and logs
 * relevant information to the console.
 */
import { env } from "../env.ts";
import app from "./app.ts";

/**
 * The port on which the server will listen.
 * This is loaded from the environment configuration.
 */
const port = env.PORT;

/**
 * Start the Express server.
 * Logs a message to the console once the server is successfully listening.
 */
const server = app.listen(port, () => {
  console.log(`Listening on port ${port}`);
});

/**
 * Handle server 'error' events.
 * Specifically checks for the 'EADDRINUSE' error code, which indicates that
 * the port is already in use, and logs a helpful message. For all other errors,
 * logs a generic failure message. In both cases, the process exits with code 1.
 *
 * @param {Error & { code?: string }} err - The error object emitted by the server.
 */
server.on("error", (err: NodeJS.ErrnoException) => {
  if ("code" in err && err.code === "EADDRINUSE") {
    console.log(
      `Port ${port} is already in use. Please choose another port or stop the process using it.`,
    );
  }
  else {
    console.log(`Failed to start server: ${err.message}`);
  }
  process.exit(1);
});
