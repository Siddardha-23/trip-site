# DESIGN.md — road-atlas trip companion

**Subject:** seven friends' winter road trip, Phoenix → San Diego → LA → Big Sur → San Francisco.
**Audience:** the seven of them, on phones, often in a moving car or a crowd, sometimes with no signal.
**Primary job:** "What's next, how do I get there, and what do I need?" in one glance.

Visual ideas come from the road itself: the green freeway guide sign, the road atlas, the
Pacific, SF fog, and the NYE fireworks. They don't come from generic travel apps.

## The one bold element

The **next stop is drawn as a green freeway guide sign** (`.guide-sign`). It uses white
road-sign type (Overpass, modelled on Highway Gothic), a white inner border and an "exit tab"
showing the time or distance. The Navigate button sits on the sign. Everything else stays quiet.

## Tokens (`src/app/globals.css`)

| Role | Token | Hex |
|---|---|---|
| Page background (fog) | `sand-50` | `#f3f5f4` |
| Raised surface | `surface` | `#ffffff` |
| Borders / chip fill | `sand-200` / `sand-100` | `#d4ddda` / `#e8edeb` |
| Text | `ink-900` / `ink-800` | `#1a2428` / `#2b383d` |
| Muted text (5.6:1 on fog) | `muted` | `#56656a` |
| Primary action, guide sign | `ember-500` (sign green) | `#0e6b45` |
| Transit, links | `pacific-500` | `#1f5f8b` |
| Warnings, "verify" | `rose-400` / `rose-500` (desert ochre) | `#c98a2b` / `#9c6516` |
| NYE / filmy highlight | `glow-300` / `glow-400` (gold) | `#f3dc8c` / `#d9a400` |

The legacy names (sand / ember / rose / glow) are kept so older components inherit the
palette. New code uses the roles above.

- **Type:** Overpass 600/800 for headings, day titles and the sign. Atkinson Hyperlegible
  400/700 for body text, at a minimum of 16 px.
- **Radius:** 6 px for chips, 8 px for buttons, 12 px for cards and the sign. Pills are only
  for filter tabs.
- **Spacing:** a 4 px scale. Cards use 12–16 px of padding; sections are 20–24 px apart.

## Layout

```
mobile 390                         desktop 1440
┌──────────────────────┐           ┌────────┬─────────────────────────┐
│ header · offline chip│           │sidebar │ header                  │
│ Day 3 of 7 · Monday  │           │ Today  │ ┌─────────────────────┐ │
│ ┌──────────────────┐ │           │ Plan   │ │ GUIDE SIGN (next)   │ │
│ │ NEXT · in 40m    │ │           │ Map    │ └─────────────────────┘ │
│ │ Wizarding World  │ │           │ Money  │ facts row (4 across)    │
│ │ [Drive][Apple]   │ │           │ ...    │ later today (cards)     │
│ └──────────────────┘ │           └────────┴─────────────────────────┘
│ driver | sunset      │
│ tonight              │   Alignment rule: everything hangs on one left
│ later today …        │   edge and a 720-900 px column.
│ done (one line each) │
├──────────────────────┤
│Today Plan Map Money ⋯│
└──────────────────────┘
```

## Principles

1. **Now first.** The current or next thing is the biggest thing on screen. Finished stops
   collapse to one line.
2. **Chips before sentences.** Time, cost, duration and how-to-get-there are chips. Prose
   sits behind "Details".
3. **Every place is one tap from navigation.** Google Maps everywhere, Apple Maps on iPhone,
   and both start from the phone's location.

## Rules

- **Motion:** one signature motion only, the route line drawing with the car on it. It
  respects `prefers-reduced-motion`. No fade-ups, hover lifts or pulsing tiles.
- **No:**
  - gradient washes or glow blobs (photo legibility scrims are allowed);
  - tracked all-caps eyebrows;
  - stat strips;
  - emoji icons;
  - "→" on buttons.
- **Copy:** facts in the group's voice ("Gates 8:00 — be there 7:30"). Unconfirmed facts get
  a "Check before going" chip.
- **States:**
  - location (idle / asking / on / denied / unavailable);
  - offline chip;
  - "nothing in this filter";
  - "that's the day".
- **Tap targets:** at least 44 px. Focus ring is a 3 px Pacific blue outline.
