import type { VercelRequest, VercelResponse } from "../src/lib/vercel-types.js";
import { pingRuntimeDatabase } from "../src/lib/actor-resolver.js";

export default async function handler(_req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (!process.env.DATABASE_URL) {
    return res.status(503).json({ status: "error", database: "unavailable" });
  }

  try {
    await pingRuntimeDatabase();
    return res.status(200).json({ status: "ok", database: "connected" });
  } catch {
    return res.status(503).json({ status: "error", database: "unavailable" });
  }
}