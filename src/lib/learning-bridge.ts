export function isTrustedLearningOrigin(origin: string, contentUri: string): boolean {
  if (!origin || !contentUri) return false;
  try {
    const expected = new URL(contentUri);
    return expected.protocol === "https:" && origin === expected.origin;
  } catch {
    return false;
  }
}
