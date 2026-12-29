import { DurableObject } from "cloudflare:workers";
import {
  BUSY,
  DEV_FALLBACK_SECRET,
  IDLE_MS,
  MAX_IP_CONNS,
  MAX_MESSAGE_BYTES,
  MAX_PEERS,
  MAX_ROOMS,
  ROOM_TTL_MS,
  checkRate,
  isAllowedOrigin,
  messageByteLength,
  normalizeRoom,
  roomExpired,
} from "./limits";
import { signToken, verifyToken } from "./token";

interface Env {
  ROOMS: DurableObjectNamespace<Room>;
  REGISTRY: DurableObjectNamespace<RoomRegistry>;
  LIMITER: DurableObjectNamespace<IpLimiter>;
  SIGNAL_SECRET?: string;
  ALLOWED_ORIGINS?: string;
}

interface Attachment {
  id: string;
  ip: string;
  leaseId: string;
  hits: number[];
}

function secretOf(env: Env): string {
  return env.SIGNAL_SECRET || DEV_FALLBACK_SECRET;
}

function extraOrigins(env: Env): string[] {
  return (env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function corsHeaders(origin: string | null, env: Env): HeadersInit {
  const allow = origin && isAllowedOrigin(origin, extraOrigins(env)) ? origin : "https://webrtc.jemmy.info";
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    Vary: "Origin",
  };
}

function json(data: unknown, status: number, origin: string | null, env: Env): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders(origin, env) },
  });
}

function clientIp(req: Request): string {
  return req.headers.get("CF-Connecting-IP") || req.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() || "0.0.0.0";
}

export class RoomRegistry extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.ctx.storage.sql.exec(`CREATE TABLE IF NOT EXISTS rooms (id TEXT PRIMARY KEY, opened_at INTEGER NOT NULL)`);
  }

  async tryOpen(room: string): Promise<boolean> {
    const existing = this.ctx.storage.sql.exec("SELECT id FROM rooms WHERE id = ?", room).toArray();
    if (existing.length) return true;
    const row = this.ctx.storage.sql.exec<{ c: number }>("SELECT COUNT(*) as c FROM rooms").one();
    if (row.c >= MAX_ROOMS) return false;
    this.ctx.storage.sql.exec("INSERT INTO rooms (id, opened_at) VALUES (?, ?)", room, Date.now());
    return true;
  }

  async closeRoom(room: string): Promise<void> {
    this.ctx.storage.sql.exec("DELETE FROM rooms WHERE id = ?", room);
  }

  async count(): Promise<number> {
    return this.ctx.storage.sql.exec<{ c: number }>("SELECT COUNT(*) as c FROM rooms").one().c;
  }
}

export class IpLimiter extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.ctx.storage.sql.exec(
      `CREATE TABLE IF NOT EXISTS leases (id TEXT PRIMARY KEY, ip TEXT NOT NULL, exp INTEGER NOT NULL)`,
    );
  }

  async acquire(ip: string, leaseId: string): Promise<boolean> {
    const now = Date.now();
    this.ctx.storage.sql.exec("DELETE FROM leases WHERE exp < ?", now);
    const row = this.ctx.storage.sql.exec<{ c: number }>("SELECT COUNT(*) as c FROM leases WHERE ip = ?", ip).one();
    if (row.c >= MAX_IP_CONNS) return false;
    this.ctx.storage.sql.exec(
      "INSERT INTO leases (id, ip, exp) VALUES (?, ?, ?)",
      leaseId,
      ip,
      now + ROOM_TTL_MS,
    );
    return true;
  }

  async release(leaseId: string): Promise<void> {
    this.ctx.storage.sql.exec("DELETE FROM leases WHERE id = ?", leaseId);
  }
}

export class Room extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.ctx.storage.sql.exec(
      `CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL)`,
    );
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
  }

  private getMeta(k: string): string | null {
    const rows = this.ctx.storage.sql.exec<{ v: string }>("SELECT v FROM meta WHERE k = ?", k).toArray();
    return rows[0]?.v ?? null;
  }

  private setMeta(k: string, v: string): void {
    this.ctx.storage.sql.exec("INSERT OR REPLACE INTO meta (k, v) VALUES (?, ?)", k, v);
  }

  private touch(): void {
    this.setMeta("last", String(Date.now()));
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/count") {
      return Response.json({ peers: this.ctx.getWebSockets().length });
    }
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("expected websocket", { status: 426 });
    }
    if (this.ctx.getWebSockets().length >= MAX_PEERS) {
      return Response.json({ error: BUSY }, { status: 429 });
    }

    const ip = url.searchParams.get("ip") || "0.0.0.0";
    const leaseId = url.searchParams.get("lease") || crypto.randomUUID();
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    this.ctx.acceptWebSocket(server);
    const id = crypto.randomUUID();
    const attachment: Attachment = { id, ip, leaseId, hits: [] };
    server.serializeAttachment(attachment);

    if (!this.getMeta("created")) this.setMeta("created", String(Date.now()));
    this.touch();
    await this.scheduleAlarm();

    const peers = this.ctx.getWebSockets().length;
    server.send(JSON.stringify({ type: "welcome", id, peers }));
    this.broadcast({ type: "peer-joined", id, peers }, server);
    this.broadcast({ type: "system", text: "A peer joined" }, server);

    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws: WebSocket, message: ArrayBuffer | string): Promise<void> {
    const att = (ws.deserializeAttachment() || {}) as Attachment;
    const now = Date.now();
    if (messageByteLength(message) > MAX_MESSAGE_BYTES) {
      ws.close(1009, "Message too large");
      return;
    }
    const rate = checkRate(att.hits || [], now);
    att.hits = rate.timestamps;
    ws.serializeAttachment(att);
    if (!rate.ok) {
      ws.close(1008, BUSY);
      return;
    }
    this.touch();
    await this.scheduleAlarm();

    if (typeof message !== "string") return;
    if (message === "ping") return;
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(message) as Record<string, unknown>;
    } catch {
      return;
    }
    if (parsed.type === "chat" && typeof parsed.text === "string") {
      const text = parsed.text.slice(0, 2000);
      this.broadcast({ type: "chat", from: att.id.slice(0, 6), text });
      return;
    }
    if (parsed.type === "signal") {
      this.broadcast({ type: "signal", from: att.id, payload: parsed.payload }, ws);
      return;
    }
    if (parsed.type === "hello") {
      ws.send(JSON.stringify({ type: "welcome", id: att.id, peers: this.ctx.getWebSockets().length }));
    }
  }

  async webSocketClose(ws: WebSocket, code: number, reason: string): Promise<void> {
    const att = ws.deserializeAttachment() as Attachment | null;
    if (att?.leaseId) {
      try {
        await this.env.LIMITER.getByName("global").release(att.leaseId);
      } catch {
        /* fail closed on next acquire via TTL */
      }
    }
    try {
      ws.close(code, reason);
    } catch {
      /* already closed */
    }
    const remaining = this.ctx.getWebSockets().filter((s) => s !== ws).length;
    this.broadcast({ type: "system", text: "A peer left" }, ws);
    if (remaining === 0) {
      const room = this.getMeta("room");
      if (room) {
        try {
          await this.env.REGISTRY.getByName("global").closeRoom(room);
        } catch {
          /* ignore */
        }
      }
    }
  }

  async webSocketError(ws: WebSocket): Promise<void> {
    await this.webSocketClose(ws, 1011, "error");
  }

  async alarm(): Promise<void> {
    const created = Number(this.getMeta("created") || Date.now());
    const last = Number(this.getMeta("last") || created);
    const why = roomExpired(created, last, Date.now());
    if (why) {
      for (const ws of this.ctx.getWebSockets()) {
        try {
          ws.close(1000, why === "ttl" ? "Room expired" : "Room idle");
        } catch {
          /* ignore */
        }
      }
      const room = this.getMeta("room");
      if (room) {
        try {
          await this.env.REGISTRY.getByName("global").closeRoom(room);
        } catch {
          /* ignore */
        }
      }
      return;
    }
    await this.scheduleAlarm();
  }

  async rememberRoom(room: string): Promise<void> {
    this.setMeta("room", room);
  }

  private async scheduleAlarm(): Promise<void> {
    const created = Number(this.getMeta("created") || Date.now());
    const last = Number(this.getMeta("last") || created);
    const next = Math.min(created + ROOM_TTL_MS, last + IDLE_MS);
    await this.ctx.storage.setAlarm(next);
  }

  private broadcast(msg: unknown, except?: WebSocket): void {
    const data = JSON.stringify(msg);
    for (const peer of this.ctx.getWebSockets()) {
      if (except && peer === except) continue;
      try {
        peer.send(data);
      } catch {
        /* ignore */
      }
    }
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get("Origin");
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      if (!isAllowedOrigin(origin, extraOrigins(env))) return new Response("forbidden", { status: 403 });
      return new Response(null, { status: 204, headers: corsHeaders(origin, env) });
    }

    if (url.pathname === "/api/health") {
      return json({ ok: true }, 200, origin, env);
    }

    if (!isAllowedOrigin(origin, extraOrigins(env))) {
      return json({ error: "Origin not allowed" }, 403, origin, env);
    }

    const room = normalizeRoom(url.searchParams.get("room"));

    if (url.pathname === "/api/token") {
      if (!room) return json({ error: "Room must be 6 letters or digits" }, 400, origin, env);
      try {
        const registry = env.REGISTRY.getByName("global");
        const open = await registry.tryOpen(room);
        if (!open) return json({ error: BUSY }, 429, origin, env);
        const countRes = await env.ROOMS.getByName(room).fetch("https://room/count");
        const { peers } = (await countRes.json()) as { peers: number };
        if (peers >= MAX_PEERS) return json({ error: BUSY }, 429, origin, env);
        const token = await signToken(secretOf(env), room);
        return json({ token, room, ttlMs: 300000 }, 200, origin, env);
      } catch {
        return json({ error: BUSY }, 429, origin, env);
      }
    }

    if (url.pathname === "/api/ws") {
      if (!room) return json({ error: "Room must be 6 letters or digits" }, 400, origin, env);
      const token = url.searchParams.get("token") || "";
      const valid = await verifyToken(secretOf(env), token, room);
      if (!valid) return json({ error: "Invalid or expired token" }, 401, origin, env);

      if (request.headers.get("Upgrade") !== "websocket") {
        return json({ error: "Expected WebSocket upgrade" }, 426, origin, env);
      }

      const ip = clientIp(request);
      const leaseId = crypto.randomUUID();
      try {
        const allowed = await env.LIMITER.getByName("global").acquire(ip, leaseId);
        if (!allowed) return json({ error: BUSY }, 429, origin, env);
        const opened = await env.REGISTRY.getByName("global").tryOpen(room);
        if (!opened) {
          await env.LIMITER.getByName("global").release(leaseId);
          return json({ error: BUSY }, 429, origin, env);
        }
        const stub = env.ROOMS.getByName(room);
        await stub.rememberRoom(room);
        const proxied = new Request(`https://room/ws?ip=${encodeURIComponent(ip)}&lease=${encodeURIComponent(leaseId)}`, request);
        const res = await stub.fetch(proxied);
        if (res.status !== 101) {
          await env.LIMITER.getByName("global").release(leaseId);
          return json({ error: BUSY }, 429, origin, env);
        }
        return res;
      } catch {
        try {
          await env.LIMITER.getByName("global").release(leaseId);
        } catch {
          /* ignore */
        }
        return json({ error: BUSY }, 429, origin, env);
      }
    }

    return json({ error: "Not found" }, 404, origin, env);
  },
} satisfies ExportedHandler<Env>;
