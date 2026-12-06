import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { username } from "better-auth/plugins";
import { Pool } from "pg";
import { PostgresDialect } from "kysely";
import { normalizeDatabaseConnectionString } from "./database-url.js";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is required by the authentication service.");
}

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

export const pool = new Pool({
  connectionString: normalizeDatabaseConnectionString(databaseUrl),
  max: 5,
  idleTimeoutMillis: 10_000,
  connectionTimeoutMillis: 10_000,
});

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
          const access = await pool.query(
            `SELECT au.status,au.role
               FROM auth."user" u
               LEFT JOIN cadas.app_users au
                 ON au.auth_provider='better-auth' AND au.auth_subject=u.id
              WHERE lower(u.email)=lower($1) OR lower(u.username)=lower($1)
              LIMIT 1`,
            [identifier],
          );
          const row = access.rows[0] as { status: string; role: string } | undefined;
          const wrongLoginMethod = ctx.path === "/sign-in/email"
            ? row?.role === "student"
            : row?.role !== "student";
          if (!row || row.status !== "active" || wrongLoginMethod) {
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
