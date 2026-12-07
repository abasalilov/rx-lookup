import { expect, test } from "@playwright/test";

// Use auto-waiting assertions, no fixed waits. After each action, wait for its
// result before the next one, because each filter builds on the current URL.
test("search, filter and sort the drug list", async ({ page }) => {
  const searchBox = page.getByRole("searchbox", { name: "Search by name" });
  const tier3 = page
    .getByRole("group", { name: "Tier", exact: true })
    .getByRole("button", { name: "3", exact: true });
  const sortByTier = page
    .getByRole("group", { name: "Sort by" })
    .getByRole("button", { name: "Tier", exact: true });
  const results = page.getByRole("main").getByRole("listitem");

  // Checks the URL, plus the exact rows and their order.
  const expectTier3Results = async () => {
    await expect(page).toHaveURL("/drugs?tier=3&sort=tier");
    await expect(tier3).toHaveAttribute("aria-pressed", "true");
    await expect(sortByTier).toHaveAttribute("aria-pressed", "true");
    await expect(results).toHaveText([
      /^Crestor.*Tier 3$/,
      /^Entresto.*Tier 3$/,
      /^Mounjaro.*Tier 3$/,
      /^Ozempic.*Tier 3$/,
      /^Vyvanse.*Tier 3$/,
    ]);
  };

  await test.step("open the list", async () => {
    await page.goto("/drugs");
    await expect(results).toHaveCount(20);
  });

  await test.step("search for one drug", async () => {
    await searchBox.fill("ator");
    await expect(page).toHaveURL("/drugs?q=ator");
    await expect(results).toHaveText([/^Atorvastatin/]);
  });

  await test.step("clear the search", async () => {
    await searchBox.clear();
    await expect(page).toHaveURL("/drugs");
    await expect(results).toHaveCount(20);
  });

  await test.step("filter by tier 3 and sort by tier", async () => {
    await tier3.click();
    await expect(tier3).toHaveAttribute("aria-pressed", "true");
    await sortByTier.click();
    await expectTier3Results();
  });

  await test.step("refresh keeps the URL and results", async () => {
    await page.reload();
    await expectTier3Results();
  });

  await test.step("search with no matches", async () => {
    await searchBox.fill("asfs");
    await expect(page.getByText("No drugs match", { exact: true })).toBeVisible();
    await expect(results).toHaveCount(0);
  });
});
