import { expect, test } from "@playwright/test";

// Closing soon (/closing): announced final performances in the next six
// weeks, by New York date. SIX closes Sunday, January 3, 2027 (shows.ts).

test("Closing soon lists SIX under its closing day, linked from Discover", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2026-12-01T15:30:00Z") });
  await page.goto("/");
  await page.getByRole("link", { name: "Closing soon" }).click();
  await expect(page).toHaveURL(/\/closing$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Closing soon" }),
  ).toBeVisible();
  await page.clock.runFor(2000);
  const day = page.getByRole("heading", { name: "Sunday, January 3" });
  await expect(day).toBeVisible();
  await expect(page.getByText("33 days left").first()).toBeVisible();
  await expect(
    page.getByRole("link", { name: /SIX: The Musical/ }),
  ).toHaveAttribute("href", "/shows/six");
});

test("the day after its final performance, a show is gone", async ({ page }) => {
  // 12:30 AM on Monday, January 4 in New York.
  await page.clock.install({ time: new Date("2027-01-04T05:30:00Z") });
  await page.goto("/closing");
  await page.clock.runFor(2000);
  await expect(
    page.getByRole("heading", { level: 1, name: "Closing soon" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: /SIX: The Musical/ })).toHaveCount(0);
});

test("with nothing announced in six weeks, the page says so", async ({ page }) => {
  // Long after every final performance in the catalog.
  await page.clock.install({ time: new Date("2028-06-01T15:00:00Z") });
  await page.goto("/closing");
  await page.clock.runFor(2000);
  await expect(
    page.getByText("No show has announced a final performance in the next six weeks."),
  ).toBeVisible();
});
