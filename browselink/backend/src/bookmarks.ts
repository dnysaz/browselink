import { Hono } from "hono";
import { z } from "zod";
import { getDb } from "./db.js";
import { authMiddleware, JwtPayload } from "./middleware.js";

const bookmarks = new Hono<{ Variables: { user: JwtPayload } }>();
bookmarks.use("*", authMiddleware);

const createSchema = z.object({
  title: z.string().min(1).max(200),
  url: z.string().url().max(2000),
  description: z.string().max(500).optional().default(""),
  thumbnail_url: z.string().max(2000).optional().default(""),
});

const updateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  url: z.string().url().max(2000).optional(),
  description: z.string().max(500).optional(),
  thumbnail_url: z.string().max(2000).optional(),
  order_index: z.number().int().optional(),
});

const reorderSchema = z.object({
  ids: z.array(z.string()).min(1),
});

// Fetch OG image from microlink.io
async function fetchOgImage(url: string): Promise<string> {
  try {
    const response = await fetch(
      `https://api.microlink.io/?url=${encodeURIComponent(url)}&screenshot=true&meta=false&overlay.browser=false`
    );
    if (!response.ok) return "";
    const data = await response.json() as { data?: { screenshot?: { url?: string } } };
    return data?.data?.screenshot?.url || "";
  } catch {
    return "";
  }
}

// Get all bookmarks for current user
bookmarks.get("/", async (c) => {
  const user = c.var.user;
  const result = await getDb().execute({
    sql: "SELECT * FROM bookmarks WHERE user_id = ? ORDER BY order_index ASC, created_at DESC",
    args: [user.userId],
  });
  return c.json({ bookmarks: result.rows });
});

// Reorder bookmarks (must be before /:id routes)
bookmarks.put("/reorder", async (c) => {
  const user = c.var.user;
  const body = await c.req.json();
  const parsed = reorderSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Invalid input", details: parsed.error.flatten() }, 400);
  }

  for (let i = 0; i < parsed.data.ids.length; i++) {
    await getDb().execute({
      sql: "UPDATE bookmarks SET order_index = ? WHERE id = ? AND user_id = ?",
      args: [i, parsed.data.ids[i]!, user.userId],
    });
  }

  return c.json({ success: true });
});

// Create a bookmark (auto-fetches OG image)
bookmarks.post("/", async (c) => {
  const user = c.var.user;
  const body = await c.req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Invalid input", details: parsed.error.flatten() }, 400);
  }

  const { title, url, description } = parsed.data;
  let { thumbnail_url } = parsed.data;

  // Auto-fetch OG image if no thumbnail provided
  if (!thumbnail_url) {
    thumbnail_url = await fetchOgImage(url);
  }

  const id = crypto.randomUUID();

  // Get max order_index
  const maxResult = await getDb().execute({
    sql: "SELECT COALESCE(MAX(order_index), -1) + 1 as next_order FROM bookmarks WHERE user_id = ?",
    args: [user.userId],
  });
  const orderRow = maxResult.rows[0] as Record<string, number>;
  const order_index = orderRow.next_order!;

  await getDb().execute({
    sql: "INSERT INTO bookmarks (id, user_id, title, url, description, thumbnail_url, order_index) VALUES (?, ?, ?, ?, ?, ?, ?)",
    args: [id, user.userId, title, url, description, thumbnail_url, order_index],
  });

  return c.json({ bookmark: { id, user_id: user.userId, title, url, description, thumbnail_url, order_index } }, 201);
});

// Update a bookmark
bookmarks.put("/:id", async (c) => {
  const user = c.var.user;
  const id = c.req.param("id");
  const body = await c.req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Invalid input", details: parsed.error.flatten() }, 400);
  }

  // Verify ownership
  const existing = await getDb().execute({
    sql: "SELECT id FROM bookmarks WHERE id = ? AND user_id = ?",
    args: [id, user.userId],
  });
  if (existing.rows.length === 0) {
    return c.json({ error: "Bookmark not found" }, 404);
  }

  const updates: string[] = [];
  const values: (string | number)[] = [];

  for (const [key, value] of Object.entries(parsed.data)) {
    if (value !== undefined) {
      updates.push(`${key} = ?`);
      values.push(value as string | number);
    }
  }

  if (updates.length === 0) {
    return c.json({ error: "No fields to update" }, 400);
  }

  values.push(id);
  await getDb().execute({
    sql: `UPDATE bookmarks SET ${updates.join(", ")} WHERE id = ?`,
    args: values,
  });

  const result = await getDb().execute({
    sql: "SELECT * FROM bookmarks WHERE id = ?",
    args: [id],
  });

  return c.json({ bookmark: result.rows[0] });
});

// Delete a bookmark
bookmarks.delete("/:id", async (c) => {
  const user = c.var.user;
  const id = c.req.param("id");

  const existing = await getDb().execute({
    sql: "SELECT id FROM bookmarks WHERE id = ? AND user_id = ?",
    args: [id, user.userId],
  });
  if (existing.rows.length === 0) {
    return c.json({ error: "Bookmark not found" }, 404);
  }

  await getDb().execute({
    sql: "DELETE FROM bookmarks WHERE id = ?",
    args: [id],
  });

  return c.json({ success: true });
});

export { bookmarks };
