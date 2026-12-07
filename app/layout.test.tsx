import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import RootLayout from "./layout";

// next/font functions only work inside the Next.js compiler.
vi.mock("next/font/google", () => ({
  Geist: () => ({ variable: "font-sans" }),
  Geist_Mono: () => ({ variable: "font-mono" }),
}));

describe("RootLayout footer", () => {
  it("shows the app name and a link to the drug list", () => {
    // The layout renders <html>, so it has to mount on the document itself.
    render(
      <RootLayout params={Promise.resolve({})}>
        <p>Page content</p>
      </RootLayout>,
      { container: document },
    );

    const footer = within(screen.getByRole("contentinfo"));
    expect(footer.getByText("Rx Lookup practice app.")).toBeDefined();
    expect(
      footer.getByRole("link", { name: "Browse drugs" }).getAttribute("href"),
    ).toBe("/drugs");
  });
});
