import { Pool } from "pg";
import { normalizeDatabaseConnectionString } from "./database-url.js";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is required by the application database.");
}

export const pool = new Pool({
  connectionString: normalizeDatabaseConnectionString(databaseUrl),
  max: 5,
  idleTimeoutMillis: 10_000,
  connectionTimeoutMillis: 10_000,
});
