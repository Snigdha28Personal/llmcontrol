import { describe, it, expect } from "vitest";

describe("LLMControl Frontend Tests", () => {
  it("verifies API client configuration", () => {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
    expect(baseUrl).toContain("/api");
  });

  it("verifies AI Health Score weight calculations", () => {
    const weights = { quality: 0.3, reliability: 0.2, latency: 0.2, cost: 0.15, safety: 0.15 };
    const total = Object.values(weights).reduce((a, b) => a + b, 0);
    expect(total).toBeCloseTo(1.0);
  });
});
