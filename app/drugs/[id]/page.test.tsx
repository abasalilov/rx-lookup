import { text } from "node:stream/consumers";
import { screen } from "@testing-library/react";
import { prerenderToNodeStream } from "react-dom/static";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import DrugPage from "./page";

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("FORMULARY_API_URL", "http://formulary.test");
  vi.spyOn(console, "error").mockImplementation(() => {}); // expected failures
});

afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

// RTL's render() can't run async Server Components. React's prerender can, and
// it waits for everything inside <Suspense> before finishing.
async function renderPage(id: string) {
  const { prelude } = await prerenderToNodeStream(
    <DrugPage params={Promise.resolve({ id })} />,
  );
  document.body.innerHTML = await text(prelude);
}

// The value next to the "Formulary" label; the page shows a tier elsewhere too.
const formularyRow = () =>
  screen.getByText("Formulary", { selector: "dt" }).nextElementSibling
    ?.textContent;

describe("DrugPage formulary data", () => {
  it("shows the formulary tier when the service has the drug", async () => {
    // Tier 2 differs from humira's local tier (4), proving where it came from.
    fetchMock.mockResolvedValue(
      Response.json({ drugId: "humira", tier: 2, requiresPriorAuth: true }),
    );
    await renderPage("humira");

    expect(formularyRow()).toContain("Prior auth required");
    // React's HTML puts a comment between "Tier " and the number; text ignores it.
    expect(formularyRow()).toContain("Tier 2");
  });

  it('shows "No formulary data" when the service doesn\'t know the drug', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 404 }));
    await renderPage("ozempic");

    expect(formularyRow()).toContain("No formulary data");
  });

  it('shows "Formulary unavailable" and the rest of the page when the service is down', async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));
    await renderPage("humira");

    expect(formularyRow()).toContain("Formulary unavailable");
    expect(screen.getByRole("heading", { name: "Humira" })).toBeDefined();
    expect(screen.getByText(/^Injectable biologic/)).toBeDefined();
    expect(screen.getByText("TNF blocker (biologic)")).toBeDefined();
    expect(screen.getByRole("textbox", { name: /member id/i })).toBeDefined();
  });
});
