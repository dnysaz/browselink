import { Hono } from "hono";
import { cors } from "hono/cors";
import { db } from "./db.js";
import { auth } from "./auth.js";
import { bookmarks } from "./bookmarks.js";
import { authMiddleware, JwtPayload } from "./middleware.js";

type Variables = {
  user: JwtPayload;
};

const app = new Hono<{ Variables: Variables }>();

// CORS - allow localhost for dev, Vercel frontend for production
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  ...(process.env.FRONTEND_URL ? [process.env.FRONTEND_URL] : []),
];

app.use("*", cors({
  origin: allowedOrigins,
  credentials: true,
}));

// Public routes
app.route("/api/auth", auth);

// Settings
app.get("/api/settings", authMiddleware, async (c) => {
  const user = c.var.user;
  const result = await db.execute({
    sql: "SELECT * FROM user_settings WHERE user_id = ?",
    args: [user.userId],
  });
  return c.json({ settings: result.rows[0] || null });
});

app.put("/api/settings", authMiddleware, async (c) => {
  const user = c.var.user;
  const body = await c.req.json() as { background_type?: string; background_value?: string };

  await db.execute({
    sql: `UPDATE user_settings SET 
      background_type = COALESCE(?, background_type),
      background_value = COALESCE(?, background_value)
      WHERE user_id = ?`,
    args: [body.background_type || null, body.background_value || null, user.userId],
  });

  const result = await db.execute({
    sql: "SELECT * FROM user_settings WHERE user_id = ?",
    args: [user.userId],
  });
  return c.json({ settings: result.rows[0] });
});

// Bookmark routes
app.route("/api/bookmarks", bookmarks);

// Public profile - view bookmarks by username
app.get("/api/profile/:username", async (c) => {
  const username = c.req.param("username");
  const result = await db.execute({
    sql: "SELECT id FROM users WHERE username = ?",
    args: [username],
  });

  if (result.rows.length === 0) {
    return c.json({ error: "User not found" }, 404);
  }

  const userRow = result.rows[0] as Record<string, string>;
  const user = { id: userRow.id! };

  const bookmarksResult = await db.execute({
    sql: "SELECT id, title, url, description, thumbnail_url FROM bookmarks WHERE user_id = ? ORDER BY order_index ASC",
    args: [user.id],
  });

  const settingsResult = await db.execute({
    sql: "SELECT * FROM user_settings WHERE user_id = ?",
    args: [user.id],
  });

  return c.json({
    username,
    bookmarks: bookmarksResult.rows,
    settings: settingsResult.rows[0] || null,
  });
});

// Health check
app.get("/api/health", (c) => c.json({ status: "ok" }));

export default app;
