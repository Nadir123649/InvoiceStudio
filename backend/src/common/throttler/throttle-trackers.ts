import { DEFAULT_IPV6_SUBNET_PREFIX, normalizeIp } from '@nestjs/throttler';

type ThrottledRequest = {
  ip?: string;
  socket?: { remoteAddress?: string };
  body?: unknown;
  params?: Record<string, unknown>;
};

/** The caller's address. IPv6 callers count per network, since one caller can use many addresses in it. */
export function trackByIp(req: ThrottledRequest): string {
  const ip = req.ip || req.socket?.remoteAddress;
  return `ip:${ip ? normalizeIp(ip, DEFAULT_IPV6_SUBNET_PREFIX) : 'unknown'}`;
}

function submittedEmail(req: ThrottledRequest): string | null {
  // Runs before validation, so the body can hold anything.
  const email = (req.body as { email?: unknown } | null | undefined)?.email;
  return typeof email === 'string' && email.trim() ? email.trim().toLowerCase() : null;
}

/** For routes that send email: one mailbox cannot be flooded, whatever address the requests come from. */
export function trackByEmail(req: ThrottledRequest): string {
  const email = submittedEmail(req);
  return email ? `email:${email}` : trackByIp(req);
}

/** For sign-in: people behind one shared address do not use up each other's attempts. */
export function trackByIpAndEmail(req: ThrottledRequest): string {
  const email = submittedEmail(req);
  return email ? `${trackByIp(req)}:email:${email}` : trackByIp(req);
}

/** For public invoice links: each invoice has its own count per address. */
export function trackByIpAndPublicToken(req: ThrottledRequest): string {
  const token = req.params?.token;
  return typeof token === 'string' ? `${trackByIp(req)}:token:${token}` : trackByIp(req);
}
