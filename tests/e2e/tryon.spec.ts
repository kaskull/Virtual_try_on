import { expect, test } from "@playwright/test";
import sharp from "sharp";
import { promises as fs } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

async function createTempPng(name: string, color: string): Promise<string> {
  const buffer = await sharp({
    create: {
      width: 420,
      height: 540,
      channels: 4,
      background: color,
    },
  })
    .png()
    .toBuffer();

  const filePath = path.join(tmpdir(), name);
  await fs.writeFile(filePath, buffer);
  return filePath;
}

test("user can upload images without errors", async ({ page }) => {
  const personPath = await createTempPng("person-e2e.png", "#dfc4b4");
  const garmentPath = await createTempPng("garment-e2e.png", "#1f5f7f");

  await page.goto("/");
  await expect(page.locator(".hero h1")).toContainText("Sube dos fotos");

  await page.setInputFiles("#person", personPath);
  await page.setInputFiles("#garment", garmentPath);
  await page.click("#submit-btn");

  await page.waitForTimeout(2_000);
  const statusText = await page.locator("#status").textContent();

  expect(statusText).toBeTruthy();
  expect(statusText).not.toContain("inesperado");
});
