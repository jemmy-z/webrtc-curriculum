import { expect, test } from "@playwright/test";

const pages = [
  "/",
  "/m/01-packets-ip/",
  "/m/02-tcp-udp/",
  "/m/03-dns-sockets/",
  "/m/04-nat-firewalls/",
  "/m/05-tls-dtls/",
  "/m/06-http-signaling/",
  "/m/07-ice-stun-turn/",
  "/m/08-rtp-srtp/",
  "/m/09-jitter-congestion/",
  "/m/10-sfu-simulcast/",
  "/m/11-pstn-sip/",
  "/m/12-production/",
  "/m/13-capstone/",
  "/play/ice/",
  "/play/loopback/",
  "/play/datachannel/",
  "/play/chat/",
];

test("every page loads without horizontal overflow", async ({ page }) => {
  for (const path of pages) {
    const res = await page.goto(path);
    expect(res?.ok(), path).toBeTruthy();
    await expect(page.getByRole("link", { name: "Home" }).first()).toBeVisible();
    const overflow = await page.evaluate(() => {
      const doc = document.documentElement;
      return doc.scrollWidth - doc.clientWidth;
    });
    expect(overflow, path).toBeLessThanOrEqual(1);
  }
});

test("quiz marks module progress", async ({ page }) => {
  await page.goto("/m/01-packets-ip/");
  const questions = page.locator(".quiz-q");
  const count = await questions.count();
  expect(count).toBeGreaterThanOrEqual(2);
  for (let i = 0; i < count; i++) {
    await questions.nth(i).locator("button.choice").nth(1).click();
  }
  await expect(page.locator("[data-quiz-done]")).toContainText("Module marked done");
  await page.goto("/");
  await expect(page.locator(".module-card").first()).toContainText("Done");
});

test("ICE playground gathers a host candidate", async ({ page }) => {
  await page.goto("/play/ice/");
  await page.getByRole("button", { name: "Gather candidates" }).click();
  await expect(page.locator(".badge", { hasText: "host" }).first()).toBeVisible({ timeout: 20_000 });
});

test("loopback shows nonzero bitrate", async ({ page }) => {
  await page.goto("/play/loopback/");
  await page.getByRole("button", { name: "Start loopback" }).click();
  await expect
    .poll(async () => Number(await page.locator("#br").textContent()), { timeout: 25_000 })
    .toBeGreaterThan(0);
});
