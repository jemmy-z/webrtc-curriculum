import { describe, expect, it } from "vitest";
import { MODULES } from "../../src/lib/progress";

describe("curriculum map", () => {
  it("has 13 modules in order", () => {
    expect(MODULES).toHaveLength(13);
    expect(MODULES[0].id).toBe("01-packets-ip");
    expect(MODULES[12].id).toBe("13-capstone");
  });
});
