// Records a walkthrough video of pg-triage with Playwright.
// Usage: node scripts/record-demo.mjs  ->  demo/*.webm (convert with ffmpeg)
import { chromium } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "https://pg-triage.vercel.app";
const size = { width: 1440, height: 900 };

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: size, recordVideo: { dir: "demo", size } });
const page = await context.newPage();
const pause = (ms = 1600) => page.waitForTimeout(ms);

/** On-screen caption so the viewer knows what each step shows. */
async function caption(text) {
  await page.waitForLoadState("domcontentloaded");
  await page.evaluate((t) => {
    let el = document.getElementById("demo-caption");
    if (!el) {
      el = document.createElement("div");
      el.id = "demo-caption";
      Object.assign(el.style, {
        position: "fixed", left: "50%", bottom: "28px", transform: "translateX(-50%)", zIndex: "99999",
        background: "#3ecf8e", color: "#0b1a12", padding: "12px 22px", borderRadius: "8px",
        font: "600 20px system-ui, sans-serif", boxShadow: "0 6px 24px rgba(0,0,0,.45)",
        maxWidth: "80vw", textAlign: "center", pointerEvents: "none",
      });
      document.body.appendChild(el);
    }
    el.textContent = t;
  }, text);
}

async function go(path, text) {
  await page.goto(BASE + path);
  await page.waitForLoadState("networkidle");
  await pause(800);
  if (text) await caption(text);
}

async function scroll(total, step = 120, delay = 90) {
  for (let y = 0; y < total; y += step) {
    await page.mouse.wheel(0, step);
    await page.waitForTimeout(delay);
  }
}

// 1. New ticket
await go("/", "pg-triage: support triage for Postgres and Supabase issues");
await pause(3000);
await caption("Pick a ticket: a slow page, with the EXPLAIN output pasted in");
await page.getByRole("button", { name: "Orders page takes 3 seconds" }).click();
await pause(3000);
await caption("Step 1: a rule engine checks 16 known Postgres and Supabase errors");
await pause(2500);
await page.getByRole("button", { name: "Triage", exact: true }).click();
await caption("Step 2: Gemini writes the cause, safe SQL and a draft reply");
await page.getByRole("heading", { name: /Ticket #/ }).waitFor({ timeout: 60000 });
await pause(1200);
await page.getByRole("heading", { name: /Ticket #/ }).scrollIntoViewIfNeeded();
await pause(1500);
await caption("Category, severity, the rule that matched, and the likely cause");
await pause(3500);
await scroll(500);
await caption("Safe SQL to try (CREATE INDEX CONCURRENTLY) and repro steps");
await pause(3500);
await scroll(600);
await caption("Draft reply, with doc links only from a checked list");
await pause(4000);

// 2. Queue
await go("/queue", "Every ticket is saved in Neon Postgres with a status: open, escalated, solved");
await pause(4000);

// 3. Evals
await go("/evals", "Evals: 18 hand-written cases. Rules only: 77.8%. Rules + Gemini: 100%");
await pause(4500);
await scroll(700);
await caption("Each case shows what the rules found and what the model chose");
await pause(3500);
await go("/", "Live: pg-triage.vercel.app · Code: github.com/abeni-al7/pg-triage");
await pause(3500);

await context.close();
await browser.close();
