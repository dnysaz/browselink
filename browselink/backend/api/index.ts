import app from "../src/app";
import { initSchema } from "../src/schema";
import "dotenv/config";

// Initialize database schema on cold start
initSchema().catch(console.error);

// Export Hono app for Vercel serverless
export default app;
