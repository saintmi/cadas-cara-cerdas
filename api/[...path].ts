import type { VercelRequest, VercelResponse } from "../src/lib/vercel-types.js";
import { dispatchApiRequest } from "../src/lib/api-router.js";
export const config = { api: { bodyParser: false } };
export default async function handler(req: VercelRequest, res: VercelResponse) {
  return dispatchApiRequest(req, res);
}
