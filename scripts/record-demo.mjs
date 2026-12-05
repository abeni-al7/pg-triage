// Records a walkthrough video of pg-triage with Playwright.
// The key is set in sessionStorage off camera (never typed on screen); only its last 4 characters show.
// Usage: node --env-file=.env.local scripts/record-demo.mjs  ->  demo/*.webm (convert with ffmpeg)
import { chromium } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "https://pg-triage.vercel.app";
const KEY = process.env.GEMINI_API_KEY;
if (!KEY) throw new Error("GEMINI_API_KEY missing in env");
const size = { width: 1440, height: 900 };

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: size, recordVideo: { dir: "demo", size } });
const page = await context.newPage();
const pause = (ms = 1600) => page.waitForTimeout(ms);

/** On-screen caption so the viewer knows what each step shows. */
async function caption(text) {
  await page.evaluate((t) => {
    let el = document.getElementById("demo-caption");
    if (!el) {
      el = document.createElement("div");
      el.id = "demo-caption";
      Object.assign(el.style, {
        position: "fixed", left: "50%", bottom: "28px", transform: "translateX(-50%)", zIndex: "99999",
        background: "#1d1f22", color: "#f6f3ea", padding: "12px 22px", borderRadius: "3px",
        font: "600 20px 'Sofia Sans', system-ui, sans-serif", maxWidth: "80vw", textAlign: "center", pointerEvents: "none",
      });
      document.body.appendChild(el);
    }
    el.textContent = t;
  }, text);
}

async function go(path, text) {
  await page.goto(BASE + path);
  await page.waitForLoadState("networkidle");
  await pause(700);
  if (text) await caption(text);
}

async function scrollTo(selector) {
  await page.locator(selector).first().evaluate((el) => el.scrollIntoView({ behavior: "smooth", block: "start" }));
  await pause(900);
}

// 1. New ticket: rules run before any AI
await go("/", "pg-triage: support triage for Postgres and Supabase tickets");
await pause(3000);
await caption("Rules check 16 known errors first. Their findings are printed in black");
await pause(3500);
await page.getByRole("button", { name: "Orders page takes 3 seconds" }).click();
await caption("A slow page with EXPLAIN output: the rule spots the sequential scan");
await pause(4000);

// 2. Bring your own key
await caption("No AI key on the server. You add your own Gemini key; it goes from your browser to Google only");
await scrollTo(".keybox");
await pause(3500);
await page.evaluate((k) => {
  sessionStorage.setItem("pg-triage:gemini-key", k);
  window.dispatchEvent(new Event("pg-triage:key"));
}, KEY);
await pause(1500);
await page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
await pause(800);

// 3. Gemini writes in blue
await page.getByRole("button", { name: "Triage", exact: true }).click();
await caption("Gemini writes the cause, safe SQL and a draft reply in blue ink");
await page.locator(".strip.landed").waitFor({ timeout: 90000 });
await pause(1500);
await scrollTo(".strip.landed");
await caption("Black: what the rules found. Blue: what Gemini wrote. Doc links only from a checked list");
await pause(5000);
await page.mouse.wheel(0, 450);
await pause(3500);

// 4. Queue and evals
await go("/queue", "The queue: open, escalated, solved. Your tickets stay in your browser");
await pause(4500);
await go("/evals", "Evals on 18 hand-written cases: rules only 77.8%, rules + Gemini 100%");
await pause(5000);
await page.mouse.wheel(0, 600);
await pause(3500);
await go("/", "Live: pg-triage.vercel.app · Code: github.com/abeni-al7/pg-triage");
await pause(3500);

await context.close();
await browser.close();
