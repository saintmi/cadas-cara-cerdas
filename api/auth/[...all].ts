import type { VercelRequest, VercelResponse } from "@vercel/node";
import { toNodeHandler } from "better-auth/node";
import { auth } from "../../src/lib/auth";

export const config = { api: { bodyParser: false } };

const handler = toNodeHandler(auth.handler);

export default function authHandler(req: VercelRequest, res: VercelResponse) {
  return handler(req, res);
}
