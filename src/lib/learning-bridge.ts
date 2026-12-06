export function getTrustedLearningOrigin(contentUri: string, appOrigin: string): string | null {
  if (!contentUri || !appOrigin) return null;
  try {
    const content = new URL(contentUri);
    const app = new URL(appOrigin);
    if (content.protocol !== "https:" || content.username || content.password) return null;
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
