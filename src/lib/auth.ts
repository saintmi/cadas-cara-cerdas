import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { username } from "better-auth/plugins";
import { PostgresDialect } from "kysely";
import { pool } from "./database.js";
import { resolveCadasActorByAuthSubject } from "./actor-resolver.js";

const secret = process.env.BETTER_AUTH_SECRET;
if (!secret || secret.length < 32) {
  throw new Error("BETTER_AUTH_SECRET must contain at least 32 characters.");
}
const provisioningSecret = process.env.CADAS_PROVISIONING_SECRET;
if (!provisioningSecret || provisioningSecret.length < 32) {
  throw new Error("CADAS_PROVISIONING_SECRET must contain at least 32 characters.");
}

const trustedOrigins = (process.env.BETTER_AUTH_TRUSTED_ORIGINS ??
  "http://localhost:3000,https://lescadas.site")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

export const auth = betterAuth({
  database: {
    dialect: new PostgresDialect({ pool }),
    type: "postgres",
    schemaName: "auth",
  },
  secret,
  baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
  trustedOrigins,
  rateLimit: {
    enabled: true,
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
      "/sign-in/username": { window: 60, max: 5 },
      "/sign-up/email": { window: 60, max: 20 },
    },
  },
  emailAndPassword: {
    enabled: true,
    disableSignUp: false,
    requireEmailVerification: false,
    autoSignIn: false,
  },
  plugins: [
    username({
      displayUsername: false,
      immutableUsername: true,
      minUsernameLength: 4,
      maxUsernameLength: 32,
      usernameValidator: (value) => /^[a-zA-Z0-9._-]+$/.test(value),
    }),
  ],
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-up/email") {
        const supplied = ctx.headers?.get("x-cadas-provisioning-key");
        if (!supplied || supplied !== provisioningSecret) {
          throw new APIError("FORBIDDEN", { message: "Public account registration is disabled." });
        }
      }
      if (ctx.path === "/sign-in/email" || ctx.path === "/sign-in/username") {
        const requestBody = ctx.body as Record<string, unknown> | undefined;
        const identifier = ctx.path === "/sign-in/email"
          ? (typeof requestBody?.email === "string" ? requestBody.email : "")
          : (typeof requestBody?.username === "string" ? requestBody.username : "");
        if (identifier) {
          // The auth connection may read only Better Auth's schema. CADAS identity
          // is resolved by a narrow SECURITY DEFINER function through the RLS runtime role.
          const identity = await pool.query(
            `SELECT id FROM auth."user"
              WHERE lower(email)=lower($1) OR lower(username)=lower($1)
              LIMIT 1`,
            [identifier],
          );
          const authSubject = identity.rows[0]?.id as string | undefined;
          const actor = authSubject ? await resolveCadasActorByAuthSubject(authSubject) : null;
          const wrongLoginMethod = ctx.path === "/sign-in/email"
            ? actor?.role === "student"
            : actor?.role !== "student";
          if (!actor || actor.status !== "active" || wrongLoginMethod) {
            throw new APIError("FORBIDDEN", { message: "Login gagal." });
          }
        }
      }
    }),

  },
  advanced: {
    defaultCookieAttributes: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    },
  },
});

/** Delete only a Better Auth identity during compensation after CADAS provisioning fails. */
export async function deleteAuthUser(authUserId: string): Promise<void> {
  await pool.query('DELETE FROM auth."user" WHERE id = $1', [authUserId]);
}

/** Test-process shutdown hook; does not expose the underlying database pool. */
export async function closeAuthDatabase(): Promise<void> {
  await pool.end();
}
