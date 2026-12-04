import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { username } from "better-auth/plugins";
import { Pool } from "@neondatabase/serverless";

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
  connectionString: databaseUrl,
  options: "-c search_path=auth",
  max: 5,
  idleTimeoutMillis: 10_000,
  connectionTimeoutMillis: 10_000,
});

export const auth = betterAuth({
  database: pool,
  secret,
  baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
  trustedOrigins,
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
        const identifier = ctx.path === "/sign-in/email"
          ? (typeof ctx.body?.email === "string" ? ctx.body.email : "")
          : (typeof ctx.body?.username === "string" ? ctx.body.username : "");
        if (identifier) {
          const access = await pool.query(
            `SELECT au.status
               FROM auth."user" u
               LEFT JOIN cadas.app_users au
                 ON au.auth_provider='better-auth' AND au.auth_subject=u.id
              WHERE lower(u.email)=lower($1) OR lower(u.username)=lower($1)
              LIMIT 1`,
            [identifier],
          );
          if (!access.rowCount || access.rows[0].status !== "active") {
            throw new APIError("FORBIDDEN", { message: "Login gagal." });
          }
        }
      }
    }),
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/change-password") {
        const authUserId = ctx.context.session?.user.id;
        if (authUserId) {
          await pool.query(
            `UPDATE cadas.app_users
                SET must_change_password=false, updated_at=now()
              WHERE auth_provider='better-auth' AND auth_subject=$1`,
            [authUserId],
          );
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
