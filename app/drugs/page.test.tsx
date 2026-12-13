import { text } from "node:stream/consumers";
import { screen } from "@testing-library/react";
import { prerenderToNodeStream } from "react-dom/static";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getDrugById, getDrugs, type Drug } from "@/data/drugs";
import type { SearchParamsInput } from "@/lib/drugFilters";
import DrugsPage from "./page";

// The page also renders the client <DrugFilters />, which reads the router.
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
  usePathname: () => "/drugs",
  useSearchParams: () => new URLSearchParams(),
}));

afterEach(() => {
  document.body.innerHTML = "";
});

// RTL's render() can't run async Server Components. React's prerender can, and
// it waits for everything inside <Suspense> before finishing.
async function renderPage(searchParams: SearchParamsInput = {}) {
  const { prelude } = await prerenderToNodeStream(
    <DrugsPage searchParams={Promise.resolve(searchParams)} />,
  );
  document.body.innerHTML = await text(prelude);
}

function drug(id: string): Drug {
  const found = getDrugById(id);
  if (!found) throw new Error(`No drug with id "${id}" in data/drugs.ts`);
  return found;
}

// The tooltip the row's link points to with aria-describedby.
function tooltipFor(link: HTMLElement): HTMLElement {
  const id = link.getAttribute("aria-describedby");
  const tooltip = id ? document.getElementById(id) : null;
  if (!tooltip) throw new Error(`Link ${link.getAttribute("href")} has no tooltip`);
  return tooltip;
}

const drugLinks = () =>
  screen
    .getAllByRole("link")
    .filter((link) => link.getAttribute("href")?.startsWith("/drugs/"));

describe("DrugsPage description tooltips", () => {
  it("describes the row's link with its drug's description", async () => {
    await renderPage({ q: "ator" });

    const [link] = drugLinks();
    expect(drugLinks()).toHaveLength(1);
    expect(link.getAttribute("href")).toBe("/drugs/atorvastatin");

    const tooltip = tooltipFor(link);
    expect(tooltip.getAttribute("role")).toBe("tooltip");
    expect(tooltip.textContent).toBe(drug("atorvastatin").description);
  });

  it("gives every drug a tooltip with its own description", async () => {
    await renderPage();

    const links = drugLinks();
    expect(links).toHaveLength(getDrugs().length);
    for (const link of links) {
      const id = link.getAttribute("href")?.replace("/drugs/", "") ?? "";
      expect(tooltipFor(link).textContent).toBe(drug(id).description);
    }
  });
});
