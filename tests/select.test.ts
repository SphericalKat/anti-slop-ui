import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

const root = new URL("..", import.meta.url);
const pageUrl = pathToFileURL(new URL("examples/components.html", root).pathname).href;
const chromiumReady = existsSync(chromium.executablePath());

describe.skipIf(!chromiumReady)("progressive select enhancement", () => {
  test("keeps the native value and listbox state in sync", async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 480, height: 300 } });
    try {
      await page.goto(pageUrl);
      const triggers = page.locator('button[data-component="select"]');
      await triggers.nth(0).click();
      await triggers.nth(1).click();

      expect(await triggers.nth(0).getAttribute("aria-expanded")).toBe("false");
      expect(await triggers.nth(1).getAttribute("aria-expanded")).toBe("true");

      const menu = page.locator('[data-component="menu"][data-slot="select-content"]:not([hidden])');
      const rect = await menu.boundingBox();
      expect(rect && rect.y >= 0 && rect.y + rect.height <= 300).toBe(true);
      expect(await triggers.nth(1).getAttribute("aria-controls")).toBe(await menu.locator('[role="listbox"]').getAttribute("id"));
      expect(await triggers.nth(1).getAttribute("aria-activedescendant")).toBe(await menu.locator('[role="option"]').first().getAttribute("id"));

      await triggers.nth(1).press("ArrowDown");
      await triggers.nth(1).press("Enter");
      expect(await page.locator('select[data-component="select"]').nth(1).inputValue()).toBe("green");
    } finally {
      await browser.close();
    }
  }, 30_000);
});
