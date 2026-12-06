export function isAllowedLearningContentUri(contentUri: string): boolean {
  if (!contentUri) return false;
  try {
    const content = new URL(contentUri);
    return content.protocol === "https:" &&
      !content.username &&
      !content.password &&
      (content.hostname === "public.blob.vercel-storage.com" ||
       content.hostname.endsWith(".public.blob.vercel-storage.com"));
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
