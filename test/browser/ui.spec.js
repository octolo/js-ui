import { expect, test } from "@playwright/test";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const fixture = pathToFileURL(
  resolve(dirname(fileURLToPath(import.meta.url)), "fixture.html")
).href;

test.beforeEach(async ({ page }) => {
  await page.goto(fixture);
});

test("browser bundle renders layout and appearance", async ({ page }) => {
  const result = await page.evaluate(() => {
    const title = document.createElement("strong");
    title.textContent = "Title";
    const row = window.JSUi.createRow([title], { border: "bottom" });
    const block = window.JSUi.createBlock([row]);
    window.JSUi.applyAppearance(block, { theme: "glass", size: "small" });
    document.body.append(block);
    return {
      rowClass: row.className,
      border: row.dataset.jsuBorder,
      theme: block.dataset.jsuTheme,
      size: block.dataset.jsuSize,
      href: window.JSUi.sanitizeHref("javascript:alert(1)"),
      escaped: window.JSUi.escapeHtml(`a<"b">`)
    };
  });

  expect(result).toEqual({
    rowClass: "jsu-row",
    border: "bottom",
    theme: "glass",
    size: "small",
    href: null,
    escaped: "a&lt;&quot;b&quot;&gt;"
  });
  await expect(page.locator(".jsu-block .jsu-row strong")).toHaveText("Title");
});
