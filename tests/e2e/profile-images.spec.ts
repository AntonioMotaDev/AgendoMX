import { expect, test } from "@playwright/test";
import { crc32, deflateSync } from "node:zlib";
import { withDb } from "./support/db";
import { OWNER_A } from "./support/fixtures";
import { hydrated, noHorizontalScroll, signIn } from "./support/helpers";

/** A solid-color PNG built by hand (no image library): big enough to pass the 32 px minimum. */
function solidPng(size: number, rgb: [number, number, number]): Buffer {
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(12 + data.length);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(crc32(body), 8 + data.length);
    return out;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 2, 0, 0, 0], 8); // 8-bit RGB
  const row = Buffer.concat([Buffer.from([0]), Buffer.from(Array.from({ length: size }, () => rgb).flat())]);
  const pixels = deflateSync(Buffer.concat(Array.from({ length: size }, () => row)));
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", header), chunk("IDAT", pixels), chunk("IEND", Buffer.alloc(0))]);
}

test.beforeEach(async () => {
  // Start every test without photos, even if an earlier run stopped halfway.
  await withDb((sql) => sql`update businesses set logo_url = null, cover_url = null where slug = ${OWNER_A.slug}`);
});

test.describe("photos from the business card in Perfil", () => {
  test("the owner adds a logo and a cover right from the card, then removes them", async ({ page }) => {
    await signIn(page);
    await page.goto("/app/perfil");
    await noHorizontalScroll(page);
    // No separate "Logo y portada" screen to open anymore.
    await expect(page.getByRole("link", { name: /Logo y portada/ })).toHaveCount(0);

    for (const [kind, add, edit] of [
      ["logo", "Agregar logo", "Cambiar logo"],
      ["cover", "Agregar portada", "Cambiar portada"],
    ] as const) {
      await hydrated(page, `[data-testid=${kind}-file]`);
      await expect(page.getByRole("button", { name: add })).toBeVisible();
      await page.locator(`[data-testid=${kind}-file]`).setInputFiles({ name: `${kind}.png`, mimeType: "image/png", buffer: solidPng(300, [200, 90, 60]) });
      await page.getByRole("button", { name: "Usar esta foto" }).click();
      await expect(page.getByText("Foto guardada")).toBeVisible();
      // Once there is a photo the control offers change / remove instead of "add".
      await expect(page.getByRole("button", { name: edit })).toBeVisible();
    }
    // Right after an upload the card shows the local copy (blob:) until the saved /media/ URL arrives; either way, two photos.
    const photos = page.locator('img:visible').and(page.locator('[src^="/media/"], [src^="blob:"]'));
    await expect(photos).toHaveCount(2);

    // Remove both through the menu, leaving the fixtures as they were.
    for (const [edit, add] of [
      ["Cambiar logo", "Agregar logo"],
      ["Cambiar portada", "Agregar portada"],
    ]) {
      await page.getByRole("button", { name: edit }).click();
      await page.getByRole("button", { name: "Quitar foto" }).click();
      await expect(page.getByRole("button", { name: add })).toBeVisible();
    }
    await expect(photos).toHaveCount(0);
  });

  test("Escape closes the photo menu and the old Logo y portada address lands on Perfil", async ({ page }) => {
    await signIn(page);
    await page.goto("/app/perfil");
    await hydrated(page, "[data-testid=logo-file]");
    await page.locator("[data-testid=cover-file]").setInputFiles({ name: "cover.png", mimeType: "image/png", buffer: solidPng(300, [60, 90, 200]) });
    await page.getByRole("button", { name: "Usar esta foto" }).click();
    await expect(page.getByText("Foto guardada")).toBeVisible();

    const trigger = page.getByRole("button", { name: "Cambiar portada" });
    await trigger.click();
    await expect(page.getByRole("button", { name: "Quitar foto" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Quitar foto" })).toHaveCount(0);
    await expect(trigger).toBeFocused();

    await page.goto("/app/perfil/imagenes");
    await expect(page).toHaveURL(/\/app\/perfil$/);
    await hydrated(page, "[data-testid=cover-file]");

    // Clean up so other specs see the fixtures untouched.
    await page.getByRole("button", { name: "Cambiar portada" }).click();
    await page.getByRole("button", { name: "Quitar foto" }).click();
    await expect(page.getByRole("button", { name: "Agregar portada" })).toBeVisible();
  });
});
