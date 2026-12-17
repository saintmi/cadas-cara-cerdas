// Restricted, RLS-enforced access to cadas.* application data.
//
// Every authenticated request that reads or writes cadas.* tables MUST go through
// withActor() below, never through the privileged `pool` exported by ./database.js.
// That privileged pool is reserved for Better Auth's own `auth` schema and for
// migration/seed scripts (see database/migrations/0010_row_level_security.sql).
//
// withActor() opens a transaction on a connection authenticated as cadas_app_runtime
// (a non-superuser, non-BYPASSRLS role) and sets the actor's id/role as transaction-local
// session state (SET LOCAL via set_config(..., true)) before running the callback. Every
// RLS policy in 0010_row_level_security.sql reads that state through
// cadas.current_actor_id()/cadas.current_actor_role() — it is never taken from request
// body, query string, or headers, and it cannot leak to another request on the same pooled
// connection because SET LOCAL is scoped to the transaction and is cleared at COMMIT/ROLLBACK.
import type { PoolClient } from "pg";
import { Pool } from "pg";
import { normalizeDatabaseConnectionString } from "./database-url.js";
import type { CadasActor } from "./server-auth.js";

const runtimeDatabaseUrl = process.env.CADAS_RUNTIME_DATABASE_URL;
if (!runtimeDatabaseUrl) {
  throw new Error("CADAS_RUNTIME_DATABASE_URL is required to serve cadas.* application data under RLS.");
}

const appPool = new Pool({
  connectionString: normalizeDatabaseConnectionString(runtimeDatabaseUrl),
  max: 5,
  idleTimeoutMillis: 10_000,
  connectionTimeoutMillis: 10_000,
});

/**
 * Runs `fn` inside a single transaction on the restricted cadas_app_runtime connection,
 * with the actor's id/role set as transaction-local session state so every RLS policy can
 * see who is asking. Commits on success, rolls back (and rethrows) on any error.
 */
export async function withActor<T>(
  actor: CadasActor,
  fn: (client: PoolClient) => Promise<T>,
): Promise<T> {
  const client = await appPool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      "SELECT set_config('cadas.user_id', $1, true), set_config('cadas.user_role', $2, true)",
      [actor.appUserId, actor.role],
    );
    const trialReviewer = await client.query(
      "SELECT EXISTS (SELECT 1 FROM cadas.package_trial_reviewers WHERE user_id=$1 AND enabled=true) AS enabled",
      [actor.appUserId],
    );
    await client.query(
      "SELECT set_config('cadas.trial_reviewer', $1, true)",
      [trialReviewer.rows[0]?.enabled ? "true" : "false"],
    );
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}
