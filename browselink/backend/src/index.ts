import "dotenv/config";
import { serve } from "@hono/node-server";
import app from "./app.js";
import { initSchema } from "./schema.js";

const port = parseInt(process.env.PORT || "3001");

async function start() {
  try {
    await initSchema();
    serve({
      fetch: app.fetch,
      port,
    });
    console.log(`🚀 Server running at http://localhost:${port}`);
  } catch (error) {
    console.error("Failed to initialize:", error);
    process.exit(1);
  }
}

start();

export default app;
