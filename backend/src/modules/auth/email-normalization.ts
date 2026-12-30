export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function insensitiveEmailFilter(email: string) {
  return { equals: normalizeEmail(email), mode: 'insensitive' as const };
}

export function isEmailUniqueViolation(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) return false;

  const candidate = error as {
    code?: unknown;
    meta?: { target?: unknown };
  };
  if (candidate.code !== 'P2002') return false;

  const target = candidate.meta?.target;
  const targets = Array.isArray(target) ? target : [target];
  return targets.some(
    (field) =>
      typeof field === 'string' &&
      (field.toLowerCase() === 'email' || /(?:^|_)email(?:_key)?$/i.test(field)),
  );
}
