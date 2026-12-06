import { auth, pool } from "./auth.js";

export type CadasActor = {
  authUserId: string;
  appUserId: string;
  displayName: string;
  role: "super_admin" | "admin" | "academic" | "teacher" | "guardian" | "student";
};

export async function getCadasActor(headers: Headers): Promise<CadasActor | null> {
  const session = await auth.api.getSession({ headers });
  if (!session) return null;

  const result = await pool.query(
    `SELECT id, display_name, role, status
       FROM cadas.app_users
      WHERE auth_provider = 'better-auth' AND auth_subject = $1
      LIMIT 1`,
    [session.user.id],
  );
  const row = result.rows[0] as
    | { id: string; display_name: string; role: CadasActor["role"]; status: string }
    | undefined;
  if (!row || row.status !== "active") return null;

  return {
    authUserId: session.user.id,
    appUserId: row.id,
    displayName: row.display_name,
    role: row.role,
  };
}

export function toRequestHeaders(headers: Record<string, string | string[] | undefined>): Headers {
  const result = new Headers();
  for (const [key, value] of Object.entries(headers)) {
    if (typeof value === "string") result.set(key, value);
    else if (Array.isArray(value)) result.set(key, value.join(", "));
  }
  return result;
}
