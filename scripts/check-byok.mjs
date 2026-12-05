// End-to-end check of bring-your-own-key: triage a sample in a real browser and record every request that
// carries the key. Passes only if the key went to Google and nowhere else.
// Usage: BASE_URL=http://localhost:3311 node --env-file=.env.local scripts/check-byok.mjs
import { chromium } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://localhost:3311";
const KEY = process.env.GEMINI_API_KEY;
if (!KEY) throw new Error("GEMINI_API_KEY missing in env");

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const leaks = [];
const google = new Set();
page.on("request", (req) => {
  const blob = `${req.url()}\n${JSON.stringify(req.headers())}\n${req.postData() ?? ""}`;
  if (!blob.includes(KEY)) return;
  const host = new URL(req.url()).host;
  if (host === "generativelanguage.googleapis.com") google.add(host);
  else leaks.push(req.url());
});

await page.goto(BASE + "/");
await page.getByRole("button", { name: "Insert fails for logged-in users" }).click();
await page.getByLabel("Your Gemini API key").fill(KEY);
await page.getByRole("button", { name: "Use key" }).click();
await page.getByText("Gemini key ready").waitFor();
await page.getByRole("button", { name: "Triage", exact: true }).click();
const landed = page.locator(".strip.landed");
const failed = page.locator(".errorline");
await landed.or(failed).first().waitFor({ timeout: 90000 });
if (await failed.count()) {
  console.log("triage error shown:", await failed.innerText());
  await browser.close();
  process.exit(1);
}
const cause = await page.locator(".written p").first().innerText();
await page.waitForTimeout(400);
await page.screenshot({ path: process.argv[2] ?? "byok-result.png", fullPage: true });
await page.goto(BASE + "/queue");
const mine = await page.getByText("Yours ·").count();
await browser.close();

console.log(JSON.stringify({ keyRequestsToGoogle: [...google], leaks, causeStart: cause.slice(0, 80), myStripsOnQueue: mine }, null, 1));
if (leaks.length || !google.size) process.exit(1);
