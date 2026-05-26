import { afterEach, describe, expect, it } from "vitest";
import { readOptionalIntEnv } from "./env";

const originalEnv = { ...process.env };

afterEach(() => {
  process.env = { ...originalEnv };
});

describe("readOptionalIntEnv", () => {
  it("returns fallback when env is missing", () => {
    delete process.env.TEST_INT;
    expect(readOptionalIntEnv("TEST_INT", 2)).toBe(2);
  });

  it("returns parsed integer when env is valid", () => {
    process.env.TEST_INT = "7";
    expect(readOptionalIntEnv("TEST_INT", 2)).toBe(7);
  });

  it("returns fallback when env is invalid", () => {
    process.env.TEST_INT = "abc";
    expect(readOptionalIntEnv("TEST_INT", 2)).toBe(2);
  });

  it("returns fallback when env is below minimum", () => {
    process.env.TEST_INT = "0";
    expect(readOptionalIntEnv("TEST_INT", 2, { min: 1 })).toBe(2);
  });
});
