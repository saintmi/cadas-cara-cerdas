export function normalizeDatabaseConnectionString(value: string): string {
  const url = new URL(value);
  const sslMode = url.searchParams.get("sslmode")?.toLowerCase();
  if (sslMode && ["prefer", "require", "verify-ca"].includes(sslMode)) {
    url.searchParams.set("sslmode", "verify-full");
  }
  return url.toString();
}
