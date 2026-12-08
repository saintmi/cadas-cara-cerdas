declare global {
  interface ImportMeta {
    readonly env?: { readonly DEV?: boolean };
  }
}

function isLocalDevelopment(): boolean {
  const serverDevelopment =
    typeof process !== "undefined" && process.env.NODE_ENV !== "production";
  const clientDevelopment =
    typeof import.meta.env !== "undefined" && import.meta.env.DEV === true;
  return serverDevelopment || clientDevelopment;
}

export function isAllowedLearningContentUri(contentUri: string): boolean {
  if (!contentUri) return false;
  try {
    const content = new URL(contentUri);
    if (content.username || content.password) return false;

    const isVercelBlob =
      content.protocol === "https:" &&
      (content.hostname === "public.blob.vercel-storage.com" ||
        content.hostname.endsWith(".public.blob.vercel-storage.com"));
    // Local HTTP content is permitted only in development for local E2E fixtures.
    const isLocalDevelopmentContent =
      isLocalDevelopment() &&
      content.protocol === "http:" &&
      (content.hostname === "localhost" || content.hostname === "127.0.0.1");

    return isVercelBlob || isLocalDevelopmentContent;
  } catch {
    return false;
  }
}

export function getTrustedLearningOrigin(contentUri: string, appOrigin: string): string | null {
  if (!isAllowedLearningContentUri(contentUri) || !appOrigin) return null;
  try {
    const content = new URL(contentUri);
    const app = new URL(appOrigin);
    if (content.origin === app.origin) return null;
    return content.origin;
  } catch {
    return null;
  }
}

export function isTrustedLearningOrigin(origin: string, contentUri: string, appOrigin: string): boolean {
  if (!origin || origin === "null") return false;
  const expectedOrigin = getTrustedLearningOrigin(contentUri, appOrigin);
  return expectedOrigin !== null && origin === expectedOrigin;
}
