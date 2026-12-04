const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isValidDomain(domain: string): boolean {
  const labels = domain.split(".");
  return labels.length >= 2 &&
    labels.every((label) =>
      /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label),
    );
}

/**
 * Builds a non-deliverable technical email required by Better Auth.
 * The email is never shown to the student and is never used as a login ID.
 * Use the immutable internal CADAS user UUID, not a name or student code.
 */
export function buildStudentTechnicalEmail(
  internalUserId: string,
  domain = "accounts.lescadas.site",
): string {
  if (!UUID_PATTERN.test(internalUserId)) {
    throw new Error("A valid immutable CADAS user UUID is required.");
  }

  const normalizedDomain = domain.trim().toLowerCase();
  if (!isValidDomain(normalizedDomain)) {
    throw new Error("CADAS_STUDENT_EMAIL_DOMAIN must be a valid domain.");
  }

  return `student.${internalUserId.toLowerCase()}@${normalizedDomain}`;
}
