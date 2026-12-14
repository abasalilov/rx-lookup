import { expect, test, type Page } from "@playwright/test";

const URGENCY_ERROR = "Invalid prior authorization urgency input";

const fields = (page: Page) => ({
  memberId: page.getByRole("textbox", { name: "Member ID" }),
  prescriberName: page.getByRole("textbox", { name: "Prescriber name" }),
  urgency: page.getByRole("textbox", { name: "Urgency" }),
  reason: page.getByRole("textbox", { name: "Reason for request" }),
  submit: page.getByRole("button", { name: /submit/i }),
});

const valid = {
  memberId: "ABC123456789",
  prescriberName: "Dr. Jane Smith",
  reason: "Patient failed two preferred alternatives.",
};

async function fillOthers(page: Page) {
  const f = fields(page);
  await f.memberId.fill(valid.memberId);
  await f.prescriberName.fill(valid.prescriberName);
  await f.reason.fill(valid.reason);
}

test.beforeEach(async ({ page }) => {
  await page.goto("/drugs/humira");
});

test("empty submit shows an error on every field", async ({ page }) => {
  const f = fields(page);
  await f.submit.click();

  await expect(page.getByText(URGENCY_ERROR)).toBeVisible();
  for (const input of [f.memberId, f.prescriberName, f.urgency, f.reason]) {
    await expect(input).toHaveAttribute("aria-invalid", "true");
  }
});

for (const bad of ["123", "urgent", "High", "   "]) {
  test(`invalid urgency "${bad}" clears only the urgency input`, async ({
    page,
  }) => {
    const f = fields(page);
    await fillOthers(page);
    await f.urgency.fill(bad);
    await f.submit.click();

    await expect(page.getByText(URGENCY_ERROR)).toBeVisible();
    await expect(f.urgency).toHaveAttribute("aria-invalid", "true");
    await expect(f.urgency).toHaveValue("");
    await expect(f.memberId).toHaveValue(valid.memberId);
    await expect(f.prescriberName).toHaveValue(valid.prescriberName);
    await expect(f.reason).toHaveValue(valid.reason);
    await expect(f.memberId).toHaveAttribute("aria-invalid", "false");
  });
}

for (const urgency of ["Urgent", "Standard"]) {
  test(`valid "${urgency}" submit shows a second green urgency success box`, async ({
    page,
  }) => {
    const f = fields(page);
    await fillOthers(page);
    await f.urgency.fill(urgency);
    await f.submit.click();

    const status = page.getByRole("status");
    const boxes = status.locator(":scope > div");
    await expect(boxes).toHaveCount(2);

    // First box: the existing prior-auth success.
    await expect(boxes.nth(0)).toContainText(
      "Prior authorization request submitted.",
    );
    await expect(boxes.nth(0)).not.toContainText(`${urgency} request`);

    // Second box: its own light-green urgency success, below the first.
    const urgencyBox = status.getByTestId("urgency-success");
    await expect(boxes.nth(1)).toHaveAttribute("data-testid", "urgency-success");
    await expect(urgencyBox).toHaveText(
      new RegExp(`^${urgency} request PA-\\S+ submitted$`),
    );
    await expect(urgencyBox).toHaveClass(/bg-emerald-50/);
  });
}
