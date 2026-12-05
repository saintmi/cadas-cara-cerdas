import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { toNodeHandler } from "better-auth/node";
import { auth } from "../../src/lib/auth.js";

export const config = { api: { bodyParser: false } };

const handler = toNodeHandler(auth.handler);

export default function authHandler(req: VercelRequest, res: VercelResponse) {
  return handler(req, res);
}
