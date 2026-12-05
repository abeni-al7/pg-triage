---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: ["app/queue/page.tsx","app/evals/page.tsx","app/tickets/[id]/page.tsx"]
---

# Surface: pg-triage app (new ticket, queue, ticket, evals)

Mode: operate. Audience: hiring reviewer at a Postgres/Supabase support team, one to two minutes, desk, daylight.
Job: paste or pick a ticket, add their own Gemini key, see a triage where rule findings and model reading are visibly
separate, then glance at the queue and the eval numbers. Key and visitor tickets stay in the browser.
Constraints: standard web controls, keyboard and screen-reader friendly, works at 390 px.

## Direction contract

THESIS: A ticket is a flight progress strip in a bay rack. Rule findings are pre-printed in black caps; Gemini's
reading is written in ballpoint blue. It refuses the category default of a dark dashboard of rounded cards.

OWN-WORLD: Warm grey bay board ground, strips in card stock tinted by category family (buff, pale blue, pink, sage),
black printed caps in ruled hairline cells, ballpoint-blue annotation text, red reversed ESCALATE plate, green solved
mark. Condensed caps for field heads, one value size, tabular numerals, system mono for SQL.

STORY: The reviewer sees the rules-then-model idea in the first strip, triages a sample with their own key in under a
minute, and sees 77.8% rules-only vs 100% with Gemini on the evals bay.

FIRST VIEWPORT: Top bar with product name, bays nav (New, Queue, Evals), key status chip. Left column: sample chips,
title, ticket text, key field, Triage button. Right: the Open bay with the latest strip at full width; empty state is
a blank strip explaining the cells.

FORM: Flight Strip Board, position 3 of my grounded list. seed:0a11156118b91a4a

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
