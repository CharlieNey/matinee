import { expect, test } from "@playwright/test";

// The layout follows the screen (DESIGN.md §10): the phone layout with its
// tab bar below 768px, the web layout with its top bar from 768px up. There
// is no Phone/Web switch, and an old stored choice changes nothing.

const topBar = (page: import("@playwright/test").Page) =>
  page.getByRole("link", { name: "Matinee home" });
// The tab bar's label is "Rush"; the top bar's is "Rush & Lottery".
const tabBar = (page: import("@playwright/test").Page) =>
  page.getByRole("link", { name: "Rush", exact: true });

for (const { width, layout } of [
  { width: 390, layout: "phone" },
  { width: 767, layout: "phone" },
  { width: 768, layout: "web" },
  { width: 1440, layout: "web" },
] as const) {
  test(`the ${layout} layout appears at ${width}px wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    if (layout === "web") {
      await expect(topBar(page)).toBeVisible();
      await expect(tabBar(page)).toBeHidden();
    } else {
      await expect(tabBar(page)).toBeVisible();
      await expect(topBar(page)).toBeHidden();
    }
  });
}

test("there is no layout switch, and an old Phone choice is ignored and cleared", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("matinee-layout-v1", "mobile"),
  );
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(topBar(page)).toBeVisible();
  await expect(page.getByRole("button", { name: "Phone" })).toHaveCount(0);
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("matinee-layout-v1")))
    .toBeNull();
});

test("resizing across 768px swaps the layout without a reload", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto("/");
  await expect(topBar(page)).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(tabBar(page)).toBeVisible();
  await expect(topBar(page)).toBeHidden();
});
