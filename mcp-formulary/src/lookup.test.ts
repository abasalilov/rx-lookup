import { describe, expect, it, vi } from "vitest";
import { lookupFormulary } from "./lookup.js";

const baseUrl = "http://formulary.test";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("lookupFormulary", () => {
  vi.spyOn(console, "error").mockImplementation(() => {});

  it("returns tier and prior auth for humira", async () => {
    const fetchFn = vi.fn(async () =>
      jsonResponse({ drugId: "humira", tier: 4, requiresPriorAuth: true }),
    );

    const result = await lookupFormulary("humira", { baseUrl, fetch: fetchFn });

    expect(fetchFn).toHaveBeenCalledWith(
      `${baseUrl}/formulary/humira`,
      expect.anything(),
    );
    expect(result).toEqual({
      status: "found",
      drugId: "humira",
      onFormulary: true,
      tier: 4,
      requiresPriorAuth: true,
    });
  });

  it("lowercases the drug ID before calling Java", async () => {
    const fetchFn = vi.fn(async () =>
      jsonResponse({ drugId: "humira", tier: 4, requiresPriorAuth: true }),
    );

    await lookupFormulary("  HUMIRA ", { baseUrl, fetch: fetchFn });

    expect(fetchFn).toHaveBeenCalledWith(
      `${baseUrl}/formulary/humira`,
      expect.anything(),
    );
  });

  it("returns not-in-formulary for an unknown drug (404)", async () => {
    const fetchFn = vi.fn(async () => new Response(null, { status: 404 }));

    const result = await lookupFormulary("notarealdrug", {
      baseUrl,
      fetch: fetchFn,
    });

    expect(result).toEqual({
      status: "not-in-formulary",
      drugId: "notarealdrug",
      onFormulary: false,
    });
  });

  it("returns unavailable when the Java service is down", async () => {
    const fetchFn = vi.fn(async () => {
      throw new TypeError("fetch failed");
    });

    const result = await lookupFormulary("humira", { baseUrl, fetch: fetchFn });

    expect(result.status).toBe("unavailable");
  });

  it("returns unavailable when Java hangs past the timeout", async () => {
    const fetchFn = vi.fn(
      (_url: string | URL | Request, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () =>
            reject(init.signal!.reason),
          );
        }),
    );

    const result = await lookupFormulary("humira", {
      baseUrl,
      fetch: fetchFn as typeof fetch,
      timeoutMs: 20,
    });

    expect(result.status).toBe("unavailable");
  });

  it("returns unavailable when Java's response has the wrong shape", async () => {
    const fetchFn = vi.fn(async () =>
      jsonResponse({ drugId: "humira", tier: 9 }),
    );

    const result = await lookupFormulary("humira", { baseUrl, fetch: fetchFn });

    expect(result.status).toBe("unavailable");
  });

  it("returns unavailable when FORMULARY_API_URL is not set", async () => {
    const fetchFn = vi.fn();

    const result = await lookupFormulary("humira", {
      baseUrl: undefined,
      fetch: fetchFn,
    });

    expect(result.status).toBe("unavailable");
    expect(fetchFn).not.toHaveBeenCalled();
  });
});
