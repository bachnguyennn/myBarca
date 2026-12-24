import { chromium } from "playwright";
import { tmpdir } from "node:os";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    const page = await browser.newPage({ viewport: { width, height } });
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("http://127.0.0.1:3000");
    await page.locator(".active").waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: tmpdir() + "/mybarca-" + width + ".png",
      fullPage: true,
    });
    assert.match(await page.locator(".active").innerText(), /07:58.172/);
    assert.equal(await page.locator(".cell").count(), 127);
    const canvas = page.locator("canvas");
    assert.ok(
      await canvas.evaluate(
        (c) =>
          c
            .getContext("2d")
            .getImageData(0, 0, c.width, c.height)
            .data.filter((v, i) => i % 4 === 3 && v > 0).length > 10000,
      ),
    );
    await canvas.click();
    await page.getByRole("heading", { name: "Zone counts" }).waitFor();
    assert.match(await page.locator("dialog").innerText(), /Hex [0-9]{3}/);
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Overhead" }).click();
    assert.equal(await canvas.count(), 0);
    await page.locator(".cell").nth(114).click();
    assert.match(await page.locator("dialog").innerText(), /Hex 115/);
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "3D spikes" }).click();
    await page.getByRole("button", { name: "12 × 8" }).click();
    assert.equal(await page.locator(".cell").count(), 96);
    await page.selectOption('[aria-label="Time window"]', "now");
    await page.locator(".filters button").click();
    assert.match(
      await page.locator("dialog").innerText(),
      /1 Barça · 3 Madrid/,
    );
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Hexagons" }).click();
    assert.equal(await page.locator(".cell").count(), 127);
    await page.locator(".back").click();
    assert.match(await page.locator(".active").innerText(), /07:58.134/);
    await page.locator(".next").click();
    await page.selectOption('[aria-label="Time window"]', "avg");
    await page.locator(".filters button").click();
    assert.match(await page.locator("dialog").innerText(), /samples/);
    await page.keyboard.press("Escape");
    await page.selectOption('[aria-label="Teams"]', "Total");
    await page.click('[title="Zoom in"]');
    await page.click("text=Players");
    await page
      .locator("dialog .row")
      .filter({ hasText: "Ansu Fati" })
      .first()
      .click();
    await page.locator(".next").click();
    assert.match(await page.locator(".headline").innerText(), /Ansu Fati/);
    await page.click("text=Matches");
    await page.locator("dialog .row").last().click();
    assert.match(await page.locator(".score").innerText(), /1 – 3/);
    await page.click("text=Archive");
    await page.fill("dialog input", "goal");
    await page.keyboard.press("Escape");
    await page.locator(".link").click();
    assert.match(await page.locator("dialog").innerText(), /3858/);
    await page.keyboard.press("Escape");
    await page.locator(".brand").click();
    await page.locator(".play").click();
    await page.waitForFunction(
      () =>
        !document.querySelector(".active").textContent.includes("07:58.172"),
    );
    await page.locator(".play").click();
    assert.deepEqual(errors, []);
    console.log(width, "passed");
  }
} finally {
  await browser.close();
}
