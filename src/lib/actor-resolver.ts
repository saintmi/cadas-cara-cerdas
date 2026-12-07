import { Pool } from "pg";
import { normalizeDatabaseConnectionString } from "./database-url.js";

const runtimeUrl = process.env.CADAS_RUNTIME_DATABASE_URL;
if (!runtimeUrl) {
  throw new Error("CADAS_RUNTIME_DATABASE_URL is required for actor resolution.");
}

const resolverPool = new Pool({
  connectionString: normalizeDatabaseConnectionString(runtimeUrl),
  max: 3,
  idleTimeoutMillis: 10_000,
  connectionTimeoutMillis: 10_000,
});

export type ResolvedCadasActor = {
  appUserId: string;
  displayName: string;
  role: "super_admin" | "admin" | "academic" | "teacher" | "guardian" | "student";
  status: string;
};

/**
 * Resolve only the minimum actor attributes needed to establish an RLS context.
 * The SQL function is narrowly scoped, SECURITY DEFINER, and executable by the
 * restricted runtime role; this module never exposes the privileged auth pool.
 */
export async function resolveCadasActorByAuthSubject(authSubject: string): Promise<ResolvedCadasActor | null> {
  const result = await resolverPool.query(
    "SELECT app_user_id, display_name, role, status FROM cadas.resolve_auth_actor($1)",
    [authSubject],
  );
  const row = result.rows[0] as {
    app_user_id: string;
    display_name: string;
    role: ResolvedCadasActor["role"];
    status: string;
  } | undefined;
  if (!row) return null;
  return {
    appUserId: row.app_user_id,
    displayName: row.display_name,
    role: row.role,
    status: row.status,
  };
}
