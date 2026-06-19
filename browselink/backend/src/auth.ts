import { Hono } from "hono";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { getDb } from "./db.js";
import { authMiddleware, JwtPayload } from "./middleware.js";

const JWT_SECRET = process.env.JWT_SECRET || "browselink-secret";
const auth = new Hono<{ Variables: { user: JwtPayload } }>();

const registerSchema = z.object({
  username: z.string().min(3).max(20).regex(/^[a-zA-Z0-9_]+$/),
  password: z.string().min(4).max(100),
});

const loginSchema = z.object({
  username: z.string(),
  password: z.string(),
});

auth.post("/register", async (c) => {
  const body = await c.req.json();
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Invalid input", details: parsed.error.flatten() }, 400);
  }

  const { username, password } = parsed.data;

  const existing = await getDb().execute({
    sql: "SELECT id FROM users WHERE username = ?",
    args: [username],
  });

  if (existing.rows.length > 0) {
    return c.json({ error: "Username already taken" }, 409);
  }

  const id = crypto.randomUUID();
  const hashedPassword = await bcrypt.hash(password, 10);

  await getDb().execute({
    sql: "INSERT INTO users (id, username, password) VALUES (?, ?, ?)",
    args: [id, username, hashedPassword],
  });

  // Create default settings
  await getDb().execute({
    sql: "INSERT INTO user_settings (user_id) VALUES (?)",
    args: [id],
  });

  const token = jwt.sign({ userId: id, username } as JwtPayload, JWT_SECRET, { expiresIn: "7d" });

  return c.json({ token, user: { id, username } }, 201);
});

auth.post("/login", async (c) => {
  const body = await c.req.json();
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Invalid input" }, 400);
  }

  const { username, password } = parsed.data;

  const result = await getDb().execute({
    sql: "SELECT id, username, password FROM users WHERE username = ?",
    args: [username],
  });

  if (result.rows.length === 0) {
    return c.json({ error: "Invalid username or password" }, 401);
  }

  const row = result.rows[0] as Record<string, string>;
  const user = { id: row.id!, username: row.username!, password: row.password! };
  const validPassword = await bcrypt.compare(password, user.password);

  if (!validPassword) {
    return c.json({ error: "Invalid username or password" }, 401);
  }

  const token = jwt.sign({ userId: user.id, username: user.username } as JwtPayload, JWT_SECRET, { expiresIn: "7d" });

  return c.json({ token, user: { id: user.id, username: user.username } });
});

auth.get("/me", authMiddleware, async (c) => {
  const user = c.var.user;
  return c.json({ user });
});

export { auth };
