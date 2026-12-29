export const BUSY = "Playground busy, try again later";
export const MAX_PEERS = 4;
export const ROOM_TTL_MS = 30 * 60 * 1000;
export const IDLE_MS = 5 * 60 * 1000;
export const MAX_MESSAGE_BYTES = 16 * 1024;
export const RATE_LIMIT = 20;
export const RATE_WINDOW_MS = 10_000;
export const MAX_ROOMS = 50;
export const MAX_IP_CONNS = 8;
export const TOKEN_TTL_MS = 5 * 60 * 1000;
export const DEV_FALLBACK_SECRET = "dev-only-insecure-signal-secret";

export function normalizeRoom(raw: string | null): string | null {
  if (!raw) return null;
  const room = raw.trim().toUpperCase();
  return /^[A-Z0-9]{6}$/.test(room) ? room : null;
}

export function messageByteLength(message: string | ArrayBuffer): number {
  if (typeof message === "string") return new TextEncoder().encode(message).byteLength;
  return message.byteLength;
}

export function checkRate(
  timestamps: number[],
  now: number,
  limit = RATE_LIMIT,
  windowMs = RATE_WINDOW_MS,
): { ok: boolean; timestamps: number[] } {
  const recent = timestamps.filter((t) => now - t < windowMs);
  if (recent.length >= limit) return { ok: false, timestamps: recent };
  return { ok: true, timestamps: [...recent, now] };
}

export function isAllowedOrigin(origin: string | null, extra: string[] = []): boolean {
  if (!origin) return false;
  if (extra.includes(origin)) return true;
  if (origin === "https://webrtc.jemmy.info") return true;
  if (origin === "https://webrtc-curriculum.pages.dev") return true;
  if (/^https:\/\/[a-z0-9-]+\.webrtc-curriculum\.pages\.dev$/.test(origin)) return true;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return true;
  return false;
}

export function roomExpired(createdAt: number, lastActivity: number, now: number): "ttl" | "idle" | null {
  if (now - createdAt >= ROOM_TTL_MS) return "ttl";
  if (now - lastActivity >= IDLE_MS) return "idle";
  return null;
}
