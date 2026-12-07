import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DrugFilters } from "./DrugFilters";

// The same router and params objects are returned on every render, as in
// Next.js. New ones each time would restart the search debounce.
const nav = vi.hoisted(() => ({
  router: { replace: vi.fn() },
  searchParams: new URLSearchParams(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => nav.router,
  usePathname: () => "/drugs",
  useSearchParams: () => nav.searchParams,
}));

const { replace } = nav.router;

function setup(search = "") {
  nav.searchParams = new URLSearchParams(search);
  render(<DrugFilters />);
  return userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
}

type Group = "Tier" | "Prior authorization" | "Sort by";

// Scoped to a group because "All" appears in more than one.
function button(group: Group, name: string) {
  return within(screen.getByRole("group", { name: group })).getByRole(
    "button",
    { name },
  );
}

const isPressed = (group: Group, name: string) =>
  button(group, name).getAttribute("aria-pressed") === "true";

beforeEach(() => {
  replace.mockClear();
  vi.useFakeTimers();
  // After each user action, RTL waits on a setTimeout. It only advances fake
  // timers if it finds a global `jest`, so without this every click hangs.
  vi.stubGlobal("jest", { advanceTimersByTime: vi.advanceTimersByTime });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("DrugFilters", () => {
  describe("clicking a button updates the URL", () => {
    it.each<{ from: string; group: Group; name: string; to: string }>([
      { from: "", group: "Tier", name: "3", to: "/drugs?tier=3" },
      { from: "tier=3", group: "Tier", name: "All", to: "/drugs" },
      { from: "", group: "Prior authorization", name: "Required", to: "/drugs?pa=true" },
      { from: "", group: "Prior authorization", name: "Not required", to: "/drugs?pa=false" },
      { from: "", group: "Sort by", name: "Tier", to: "/drugs?sort=tier" },
      { from: "sort=tier", group: "Sort by", name: "Name", to: "/drugs" },
    ])('"$from": $group → $name gives $to', async ({ from, group, name, to }) => {
      const user = setup(from);
      await user.click(button(group, name));
      expect(replace).toHaveBeenCalledExactlyOnceWith(to, { scroll: false });
    });

    it("keeps existing params", async () => {
      const user = setup("q=ator");
      await user.click(button("Tier", "3"));
      expect(replace).toHaveBeenCalledExactlyOnceWith("/drugs?q=ator&tier=3", {
        scroll: false,
      });
    });
  });

  describe("pressed buttons", () => {
    it("match the URL", () => {
      setup("tier=3&pa=true");
      expect(isPressed("Tier", "3")).toBe(true);
      expect(isPressed("Tier", "All")).toBe(false);
      expect(isPressed("Prior authorization", "Required")).toBe(true);
      expect(isPressed("Prior authorization", "All")).toBe(false);
    });

    it("fall back to All for an invalid tier", () => {
      setup("tier=ator");
      expect(isPressed("Tier", "All")).toBe(true);
    });
  });

  it("updates the URL once, 300 ms after typing stops", async () => {
    const user = setup();
    await user.type(
      screen.getByRole("searchbox", { name: "Search by name" }),
      "ator",
    );

    act(() => vi.advanceTimersByTime(299));
    expect(replace).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(1));
    expect(replace).toHaveBeenCalledExactlyOnceWith("/drugs?q=ator", {
      scroll: false,
    });

    act(() => vi.advanceTimersByTime(1000));
    expect(replace).toHaveBeenCalledTimes(1);
  });
});
