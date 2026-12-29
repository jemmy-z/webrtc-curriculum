import { describe, expect, it } from "vitest";
import {
  checkRate,
  isAllowedOrigin,
  messageByteLength,
  normalizeRoom,
  roomExpired,
} from "../src/limits";
import { signToken, verifyToken } from "../src/token";

describe("room codes", () => {
  it("accepts 6 alphanumerics", () => {
    expect(normalizeRoom("ab12cd")).toBe("AB12CD");
  });
  it("rejects junk", () => {
    expect(normalizeRoom("nope")).toBeNull();
    expect(normalizeRoom("abcdefg")).toBeNull();
  });
});

describe("origin allowlist", () => {
  it("allows production, pages preview, and localhost", () => {
    expect(isAllowedOrigin("https://webrtc.jemmy.info")).toBe(true);
    expect(isAllowedOrigin("https://webrtc-curriculum.pages.dev")).toBe(true);
    expect(isAllowedOrigin("https://abc123.webrtc-curriculum.pages.dev")).toBe(true);
    expect(isAllowedOrigin("http://localhost:5173")).toBe(true);
    expect(isAllowedOrigin("http://127.0.0.1:4173")).toBe(true);
  });
  it("fails closed for other origins", () => {
    expect(isAllowedOrigin("https://evil.example")).toBe(false);
    expect(isAllowedOrigin(null)).toBe(false);
  });
});

describe("rate limit", () => {
  it("allows 20 messages in 10s and then blocks", () => {
    let hits: number[] = [];
    const now = 1_000_000;
    for (let i = 0; i < 20; i++) {
      const r = checkRate(hits, now + i);
      expect(r.ok).toBe(true);
      hits = r.timestamps;
    }
    const blocked = checkRate(hits, now + 21);
    expect(blocked.ok).toBe(false);
  });
  it("forgets old hits", () => {
    const r = checkRate([1, 2, 3], 20_000);
    expect(r.ok).toBe(true);
    expect(r.timestamps).toEqual([20_000]);
  });
});

describe("message cap and room expiry", () => {
  it("counts utf-8 bytes", () => {
    expect(messageByteLength("hi")).toBe(2);
  });
  it("expires on ttl or idle", () => {
    expect(roomExpired(0, 0, 30 * 60 * 1000)).toBe("ttl");
    expect(roomExpired(0, 0, 5 * 60 * 1000)).toBe("idle");
    expect(roomExpired(0, 4 * 60 * 1000, 5 * 60 * 1000)).toBeNull();
  });
});

describe("token signing", () => {
  it("round-trips a valid token", async () => {
    const token = await signToken("secret", "ABC123", 1_000, 5_000);
    expect(await verifyToken("secret", token, "ABC123", 2_000)).toBe(true);
  });
  it("rejects the wrong room, secret, or expiry", async () => {
    const token = await signToken("secret", "ABC123", 1_000, 5_000);
    expect(await verifyToken("secret", token, "ZZZZZZ", 2_000)).toBe(false);
    expect(await verifyToken("other", token, "ABC123", 2_000)).toBe(false);
    expect(await verifyToken("secret", token, "ABC123", 10_000)).toBe(false);
  });
});
