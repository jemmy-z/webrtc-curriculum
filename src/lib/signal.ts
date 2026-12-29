export const BUSY = "Playground busy, try again later";

export function signalBase(): string {
  const fromEnv = import.meta.env.VITE_SIGNAL_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  const host = location.hostname;
  if (host === "localhost" || host === "127.0.0.1") return "http://127.0.0.1:8787";
  return "https://webrtc-curriculum-signal.example.workers.dev";
}

export function wsUrl(path: string): string {
  const base = signalBase();
  const u = new URL(path, base.endsWith("/") ? base : `${base}/`);
  u.protocol = u.protocol === "https:" ? "wss:" : "ws:";
  return u.toString();
}

export async function fetchToken(room: string): Promise<{ token: string; room: string }> {
  const url = `${signalBase()}/api/token?room=${encodeURIComponent(room)}`;
  const res = await fetch(url);
  const data = (await res.json().catch(() => ({}))) as { token?: string; room?: string; error?: string };
  if (!res.ok || !data.token) {
    throw new Error(data.error || (res.status === 429 ? BUSY : "Could not get a room token"));
  }
  return { token: data.token, room: data.room || room };
}

export function randomRoom(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

export const ICE_SERVERS: RTCIceServer[] = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun.cloudflare.com:3478" },
];
