import type { VercelRequest, VercelResponse } from "../src/lib/vercel-types.js";
import { neon } from "@neondatabase/serverless";

export default async function handler(_req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (!process.env.DATABASE_URL) {
    return res.status(503).json({ status: "error", database: "unavailable" });
  }

  try {
    const sql = neon(process.env.DATABASE_URL);
    await sql`select 1`;
    return res.status(200).json({ status: "ok", database: "connected" });
  } catch {
    return res.status(503).json({ status: "error", database: "unavailable" });
  }
}