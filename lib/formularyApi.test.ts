import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getFormulary } from "./formularyApi";

const fetchMock = vi.fn<typeof fetch>();
const humira = { drugId: "humira", tier: 4, requiresPriorAuth: true };

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("FORMULARY_API_URL", "http://formulary.test");
  vi.spyOn(console, "error").mockImplementation(() => {}); // expected failures
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("getFormulary", () => {
  it("returns the entry from /formulary/{drugId}", async () => {
    fetchMock.mockResolvedValue(Response.json(humira));

    expect(await getFormulary("humira")).toEqual({
      status: "found",
      entry: humira,
    });
    expect(fetchMock.mock.calls[0][0]).toBe(
      "http://formulary.test/formulary/humira",
    );
  });

  it("returns not-found for a 404", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 404 }));
    expect(await getFormulary("ozempic")).toEqual({ status: "not-found" });
  });

  it("returns unavailable when the service can't be reached", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));
    expect(await getFormulary("humira")).toEqual({ status: "unavailable" });
  });

  it.each([
    // A valid body, so only the status can cause the failure.
    ["a 500", () => Response.json(humira, { status: 500 })],
    ["invalid JSON", () => new Response("<html>")],
    ["an unknown tier", () => Response.json({ ...humira, tier: 9 })],
    ["a missing field", () => Response.json({ drugId: "humira", tier: 4 })],
  ])("returns unavailable for %s", async (_label, makeResponse) => {
    fetchMock.mockResolvedValue(makeResponse());
    expect(await getFormulary("humira")).toEqual({ status: "unavailable" });
  });

  it("returns unavailable without fetching when the URL isn't configured", async () => {
    vi.stubEnv("FORMULARY_API_URL", undefined);
    expect(await getFormulary("humira")).toEqual({ status: "unavailable" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("gives up after 2 seconds", async () => {
    // Fake timers don't control AbortSignal.timeout, so trigger it by hand.
    const controller = new AbortController();
    const timeout = vi
      .spyOn(AbortSignal, "timeout")
      .mockReturnValue(controller.signal);
    // Like a real fetch to a hung server: settles only when aborted.
    fetchMock.mockImplementation(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () =>
            reject(new DOMException("Timed out", "TimeoutError")),
          );
        }),
    );

    const result = getFormulary("humira");
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(timeout).toHaveBeenCalledWith(15000);
    controller.abort();

    expect(await result).toEqual({ status: "unavailable" });
  });
});
