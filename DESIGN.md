---
name: pg-triage
description: Postgres and Supabase support triage as a flight strip board; rules print in black, Gemini writes in blue
colors:
  bay-board: "#d9d6cc"
  bay-rail: "#c7c3b5"
  rail-shadow: "#a9a493"
  strip-paper: "#f6f3ea"
  print-black: "#1d1f22"
  pencil-grey: "#474843"
  ballpoint-blue: "#2346a8"
  ballpoint-wash: "#dfe5f4"
  escalate-red: "#b8321f"
  solved-green: "#2c6e3a"
  stock-access: "#c9dbe9"
  stock-database: "#ecdcab"
  stock-services: "#d2e1c9"
  stock-account: "#efcfca"
  stock-plain: "#e6e3db"
typography:
  headline:
    fontFamily: "Sofia Sans Condensed, Arial Narrow, sans-serif"
    fontSize: "34px"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "0.01em"
  strip-code:
    fontFamily: "Sofia Sans Condensed, Arial Narrow, sans-serif"
    fontSize: "22px"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "0.04em"
  label:
    fontFamily: "Sofia Sans Condensed, Arial Narrow, sans-serif"
    fontSize: "13px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.1em"
  body:
    fontFamily: "Sofia Sans, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "tnum"
  code:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "13.5px"
    fontWeight: 400
    lineHeight: 1.45
rounded:
  strip: "2px"
  control: "3px"
spacing:
  cell-y: "7px"
  cell-x: "10px"
  zone: "16px"
  sheet: "20px"
  column-gap: "28px"
components:
  button-primary:
    backgroundColor: "{colors.print-black}"
    textColor: "{colors.strip-paper}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "12px 18px"
  button-primary-disabled:
    backgroundColor: "{colors.bay-rail}"
    textColor: "{colors.pencil-grey}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.print-black}"
    rounded: "{rounded.control}"
    padding: "7px 10px"
  input:
    backgroundColor: "{colors.strip-paper}"
    textColor: "{colors.print-black}"
    rounded: "{rounded.control}"
    padding: "10px 12px"
  chip:
    backgroundColor: "{colors.strip-paper}"
    textColor: "{colors.print-black}"
    rounded: "{rounded.control}"
    padding: "7px 10px"
  chip-selected:
    backgroundColor: "{colors.print-black}"
    textColor: "{colors.strip-paper}"
  plate-escalated:
    backgroundColor: "{colors.escalate-red}"
    textColor: "#ffffff"
    rounded: "{rounded.strip}"
    padding: "5px 7px"
---

# Design System: pg-triage

## Overview

**Creative North Star: "The Strip Board"**

Every support ticket is a flight progress strip racked in a bay. The strip is tinted card stock, divided into hairline-ruled cells with small caps heads, and it carries two inks: what the deterministic rule engine found is printed in black, and what Gemini wrote is in ballpoint blue. The reader always knows which part is exact and which part is a model's reading.

The page is a working tool on a warm grey board, read at a desk in daylight. Density comes from ruled cells, not from padding; rank comes from weight, caps and one reversed plate, not from bigger type. Colour is a code, not decoration: the strip stock tells the category family on every page.

**Key Characteristics:**
- Strips of tinted stock with ruled cells, racked in recessed bays.
- Two inks: black print for rules, ballpoint blue for Gemini.
- One fixed category colour code across new ticket, queue, ticket and evals.
- Condensed caps for every printed field head, tabular numerals for every figure.
- One reversed plate per strip at most: ESCALATED in red.

## Colors

A restrained board-and-paper neutral set carrying a four-colour category code and two inks.

### Primary
- **Print Black** (print-black): printed rule findings, headings, primary buttons, the top rail.
- **Ballpoint Blue** (ballpoint-blue): everything Gemini wrote, links, focus rings, text selection.

### Neutral
- **Bay Board** (bay-board): the page ground.
- **Bay Rail** (bay-rail) and **Rail Shadow** (rail-shadow): recessed bays that hold strips; disabled buttons.
- **Strip Paper** (strip-paper): form sheets, inputs, blank strips, tables.
- **Pencil Grey** (pencil-grey): secondary text and cell heads.

### Category stock
- **Access Blue** (stock-access): RLS, grants, auth, PostgREST.
- **Database Buff** (stock-database): queries, pooling, schema.
- **Services Sage** (stock-services): storage, realtime, Edge Functions.
- **Account Pink** (stock-account): billing and project state.
- **Plain Stock** (stock-plain): other.

### State
- **Escalate Red** (escalate-red): the reversed ESCALATED plate and wrong eval answers only.
- **Solved Green** (solved-green): the outlined SOLVED plate and the key-ready mark.

### Named Rules
**The Two Inks Rule.** Black is for what the rules found; blue is for what the model wrote. Never print model output in black or rule output in blue.

**The Stock Code Rule.** A category always wears the same stock colour, on every page, in every size. Colour never decorates; it classifies.

## Typography

**Display Font:** Sofia Sans Condensed (with Arial Narrow)
**Body Font:** Sofia Sans (with system-ui)
**Label/Mono Font:** JetBrains Mono for SQL, ticket text and rule ids only

**Character:** a printed-form pairing: condensed caps for everything a strip printer would stamp, a calm humanist sans for reading.

### Hierarchy
- **Headline** (700, 34px, 1.1): page titles.
- **Strip code** (800, 22px, caps): the category code cell.
- **Cell value** (800, 16px, caps, 0.04em): severity and short printed values.
- **Label** (700, 10.5 to 13px, caps, 0.1 to 0.14em): cell heads, zone heads, field labels, buttons.
- **Body** (400, 15 to 17px, 1.5, tabular numerals): descriptions, Gemini text; measure kept under 76ch.
- **Code** (400, 13.5px): SQL, ticket text, rule ids.

### Named Rules
**The One Size Rule.** Inside a strip, values share one size; a value earns rank through weight, caps or the reversed plate, not by growing.

## Layout

A 1280px max container with 24px gutters. The new-ticket page is a two-column desk (5fr form sheet, 7fr bay, 28px gap); the queue is three equal bays (Open, Escalated, Solved). Strips use a cell grid (74px code, flexible title, 62px severity, 132px rules, 104px status). Below 960px everything stacks in one column; below 640px the strip wraps its rules and status cells onto a second row and the sample chips become one scrolling row.

## Elevation & Depth

Nearly flat. Bays are recessed (inset shadow `0 2px 3px rgba(0,0,0,0.12)`), strips sit just above them (`0 1px 2px rgba(29,31,34,0.18)`), and form sheets lift slightly (`0 2px 6px rgba(29,31,34,0.08)`). No other shadows.

### Named Rules
**The Rack Rule.** Depth only says "in the rack" or "on the desk". Nothing floats.

## Shapes

Square-cut paper: 2px corners on strips and plates, 3px on controls. Hairline 1px rules (30% print black) divide cells and zones. No pills, no circles except the browser's own checkbox.

## Components

### Buttons
- **Shape:** square-cut (3px).
- **Primary:** print black with strip-paper caps label, 12px 18px.
- **Hover / Focus:** pure black on hover, 1px press on active, 2px ballpoint-blue focus ring.
- **Ghost:** transparent with a hairline border, for status moves and delete.

### Chips
- **Style:** strip-paper with hairline border and a small stock-colour square naming the sample's category.
- **State:** selected chips reverse to print black.

### Inputs / Fields
- **Style:** strip-paper, hairline border, 3px corners; ticket text in mono.
- **Focus:** ballpoint-blue border plus a 3px ballpoint-wash ring.
- **Error:** escalate-red sentence under the form, naming the problem and the fix.

### Navigation
- **Style:** black top rail; bay links in condensed caps; the current page is a strip-paper tab. A KEY chip shows ready or none; GitHub on the right.

### Strip (signature component)
Header row of ruled cells (category code, title with source and time, severity, rules hit, status plate), then two zones: Printed by rules (black) and Written by Gemini (blue) with cause, safe SQL, repro steps, draft reply and checked doc links. A new strip lands in its bay with a two-step 180ms slide (`steps(2)`), disabled under reduced motion.

## Do's and Don'ts

### Do:
- **Do** keep rule output and model output in their own zones and inks.
- **Do** use the stock colour code for every category mention, including chips and eval tables.
- **Do** set every figure in tabular numerals and keep values one size inside a strip.

### Don't:
- **Don't** add a second reversed plate to a strip; ESCALATED owns it.
- **Don't** use rounded cards, glows or gradients; strips are flat stock in a rack.
- **Don't** fake paper texture, perforations or radar-screen chrome.
