import { auth } from "./auth.js";
import { resolveCadasActorByAuthSubject } from "./actor-resolver.js";

export type CadasActor = {
  authUserId: string;
  appUserId: string;
  displayName: string;
  role: "super_admin" | "admin" | "academic" | "teacher" | "guardian" | "student";
};

export async function getCadasActor(headers: Headers): Promise<CadasActor | null> {
  const session = await auth.api.getSession({ headers });
  if (!session) return null;

  const row = await resolveCadasActorByAuthSubject(session.user.id);
  if (!row || row.status !== "active") return null;

  return {
    authUserId: session.user.id,
    appUserId: row.appUserId,
    displayName: row.displayName,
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
