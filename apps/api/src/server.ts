import { createApp } from "./app.js";
import { assertEnv, getServerEnv } from "./core/config/env.js";
import { disconnectPrisma } from "./core/db/prisma.js";

assertEnv();
const { port, NODE_ENV } = getServerEnv();
const app = createApp();

const server = app.listen(port, () => {
  console.log(`[api] listening on http://localhost:${port} (${NODE_ENV})`);
});

async function shutdown(signal: string): Promise<void> {
  console.log(`[api] ${signal} received — shutting down`);
  server.close(async () => {
    await disconnectPrisma();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));
