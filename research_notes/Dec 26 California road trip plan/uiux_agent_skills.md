# UI/UX design skills for Claude Code and other coding agents: ranked, inspected and compared (December 2026)

Research method: read-only. All star counts come from the GitHub REST API (`gh api repos/OWNER/REPO`) between **2026-12-05 23:53:00 and 23:57:33 UTC**. SKILL.md files, READMEs and scripts were read through `gh api .../contents/...` into a scratch folder. Nothing was installed or run. All repo text was treated as data. Install counts come from the skills.sh leaderboard, fetched the same session. The project context (Next.js 16.4.6, React 19.3, Tailwind 4.3.3, three.js and Google Maps; **no shadcn `components.json` and no motion library**) comes from `/mnt/d/Personal-Projects/trip-site/package.json`.

## Q1. Which UI/UX skills and design-rule repos exist, and how do they rank by stars?

### Takeaway
Seven UI/UX skill repos stand out: ui-ux-pro-max (159,414 stars), taste-skill (125,973), impeccable (122,525), emilkowalski/skills (63,014), vercel-labs/agent-skills (35,492), Google's DESIGN.md spec (29,551) and the ibelick UI-skills registry (11,741). After these comes a mid tier of focused skills: interface-design 6,090, make-interfaces-feel-better 4,474, LottieFiles motion 4,173, design-motion-principles 1,710. Stars are high everywhere in this ecosystem and are a weak quality signal. One example: the most-installed "design" skill on skills.sh has only 51 stars.

### Cited Findings
**Dedicated UI/UX design skills (stars fetched 2026-12-05 ~23:53–23:57 UTC)**

| Rank | Repo | Stars | Last push | License | What it is |
|---|---|---|---|---|---|
| 1 | nextlevelbuilder/ui-ux-pro-max-skill | 159,414 | 2026-12-05 | MIT | Searchable design database plus Python search CLI. 7 skills in the repo — [repo](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) |
| 2 | Leonxlnx/taste-skill | 125,973 | 2026-12-04 | MIT | "design-taste-frontend" v2.5.1: anti-slop website builder with a browser "finish gate" — [repo](https://github.com/Leonxlnx/taste-skill) |
| 3 | pbakaus/impeccable | 122,525 | 2026-12-05 | Apache-2.0 | One skill with 24 sub-commands and a 62-rule slop detector — [repo](https://github.com/pbakaus/impeccable) |
| 4 | emilkowalski/skills (`emilkowalski/skill` redirects here) | 63,014 | 2026-12-02 | MIT | 20+ small skills on motion, polish and mobile web — [repo](https://github.com/emilkowalski/skills) |
| 5 | vercel-labs/agent-skills | 35,492 | 2026-11-20 | none detected by API | web-design-guidelines, react-best-practices, composition-patterns, react-view-transitions and others — [repo](https://github.com/vercel-labs/agent-skills) |
| 6 | google-labs-code/design.md | 29,551 | 2026-11-18 | Apache-2.0 | A format spec for DESIGN.md token and rationale files (a convention, not a rules skill) — [repo](https://github.com/google-labs-code/design.md) |
| 7 | ibelick/ui-skills | 11,741 | 2026-12-05 | MIT | Registry site, CLI and MCP (ui-skills.com). The actual skills live in **ibelick/skills (457 stars)** — [ui-skills](https://github.com/ibelick/ui-skills), [skills](https://github.com/ibelick/skills) |
| 8 | Dammyjay93/interface-design | 6,090 | 2026-06-20 | MIT | Craft plus memory (`.interface-design/system.md`). The README says it is for apps and dashboards, "Not for marketing sites" — [repo](https://github.com/Dammyjay93/interface-design) |
| 9 | jakubkrehel/make-interfaces-feel-better | 4,474 | 2026-12-02 | MIT | 19 polish principles, pure markdown — [repo](https://github.com/jakubkrehel/make-interfaces-feel-better) |
| 10 | LottieFiles/motion-design-skill | 4,173 | 2026-11-23 | MIT | Motion philosophy: timing, easing, choreography — [repo](https://github.com/LottieFiles/motion-design-skill) |
| 11 | kylezantos/design-motion-principles | 1,710 | 2026-05-30 | MIT | Motion create/audit through Emil, Jakub and Jhey "lenses" — [repo](https://github.com/kylezantos/design-motion-principles) |
| 12 | raphaelsalaja/userinterface-wiki | 969 | 2026-07-29 | MIT | "A Living Manual for Better Interfaces" (wiki, not inspected in depth) — [repo](https://github.com/raphaelsalaja/userinterface-wiki) |
| — | Smaller repos, all under 600 stars: senlindesign/taste-skill 547; smokeeaasd/flawless-ui-ux 270; Ilm-Alan/frontend-design 213; uxpilot-ai/frontend-design-skill 210; uizze/uizze 176; Moddingflow/better-design 119; h3nryprod01/design-taste 113 (a merge of emil, impeccable and taste); Leonxlnx/taste-skill-classics 74; draftbit/mobile-taste-skill 32 (React Native only) | | | | from `gh search repos` the same session |

**Larger collections that contain UI skills**

| Repo | Stars | Last push | License | UI-relevant content |
|---|---|---|---|---|
| obra/superpowers | 333,314 | 2026-11-28 | MIT | A development-process framework, **not UI** — [repo](https://github.com/obra/superpowers) |
| anthropics/skills | 204,762 | 2026-12-04 | per-skill LICENSE.txt (no repo-level license detected) | frontend-design (9,390 B), web-artifacts-builder (3,087 B), canvas-design (11,939 B plus bundled fonts), theme-factory (3,124 B) — [repo](https://github.com/anthropics/skills) |
| shadcn-ui/ui | 130,034 | 2026-12-05 | MIT | Official `skills/shadcn/SKILL.md` (22,307 B) — [SKILL.md](https://github.com/shadcn-ui/ui/blob/main/skills/shadcn/SKILL.md) |
| addyosmani/agent-skills | 122,881 | 2026-12-03 | MIT | 26 engineering skills, including frontend-ui-engineering (12,573 B) and accessibility-engineering (7,846 B) — [repo](https://github.com/addyosmani/agent-skills) |
| nexu-io/open-design | 111,173 | 2026-12-05 | Apache-2.0 | A local-first "AI design agent workspace" app, not a drop-in skill — [repo](https://github.com/nexu-io/open-design) |
| wshobson/agents | 43,241 | 2026-12-02 | MIT | `ui-design` plugin with 9 short skills (responsive-design is only 1,989 B; visual-design-foundations 7,218 B; interaction-design 7,572 B; accessibility-compliance 2,402 B); also tailwind-design-system and an accessibility-compliance plugin — [repo](https://github.com/wshobson/agents/tree/main/plugins/ui-design/skills) |
| vercel-labs/skills (the `npx skills` CLI) | 42,478 | 2026-12-04 | MIT | Installer tool — [repo](https://github.com/vercel-labs/skills) |
| alchaincyf/huashu-design | 31,700 | 2026-12-05 | MIT | Chinese-language all-in-one design skill — [repo](https://github.com/alchaincyf/huashu-design) |

**Awesome lists (for discovery only)**: ComposioHQ/awesome-claude-skills 81,060 (last push 2026-09-18); VoltAgent/awesome-agent-skills 37,838 (2026-11-29, MIT); travisvn/awesome-claude-skills 16,013 (last push 2026-04-28, stale); BehiSecc/awesome-claude-skills 10,531. Sources: [ComposioHQ](https://github.com/ComposioHQ/awesome-claude-skills), [VoltAgent](https://github.com/VoltAgent/awesome-agent-skills), [travisvn](https://github.com/travisvn/awesome-claude-skills).
- VoltAgent's design section lists vendor-official design skills that are not on the main GitHub search ranking, among them `microsoft/frontend-design-review`, `google-labs-code/design-md`, `vercel-labs/react-view-transitions` and `vercel-labs/web-design-guidelines` — [VoltAgent README](https://github.com/VoltAgent/awesome-agent-skills)

**Install counts on skills.sh (rounded, all time, page undated)**:
- frontend-design (anthropics) 1.2M
- web-design-guidelines (vercel) 947.8K
- design-taste-frontend (taste-skill) 868.6K
- emil-design-eng 511.8K
- ui-ux-pro-max 492.8K
- impeccable 462.5K
- several older taste-skill variants at about 380–460K each
- review-animations (emil) 362.9K
- apple-design (emil) 357.9K

Source: [skills.sh](https://skills.sh/).
- Anomaly: skills.sh ranks `designed-by-ai/skills` design-mobile-apps #3 overall with 1.8M installs. The GitHub repo has **51 stars** (created 2026-09-04), and the skill is a REST-API wrapper for the commercial sleek.design service that requires `SLEEK_API_KEY` — [skills.sh](https://skills.sh/), [repo](https://github.com/designed-by-ai/skills)
- Search results also showed many near-identical "r08-/r09-/r16-…" repos derived from the awesome lists, each with 50–57 stars and all pushed on 2026-04-28. That pattern looks like star farming or spam — `gh search repos "awesome claude skills"` output

### Inferences
- Star counts in this space are inflated relative to normal OSS (six-figure counts on repos created in 2026) and diverge from install counts. Treat stars as a "widely known" signal, not as evidence of quality. The content inspection in Q2 is what should drive selection.
- The "big three" by stars (ui-ux-pro-max, taste-skill, impeccable) are each heavy systems with scripts. The best value per token for an existing app is in the smaller, pure-markdown skills (Emil, Vercel, Jakub, ibelick).

### Gaps
- No star history was pulled, so the authenticity of star counts cannot be verified.
- The skills.sh numbers are rounded and the page shows no date.
- raphaelsalaja/userinterface-wiki, microsoft/frontend-design-review and uizze were not inspected in depth.

## Q2. What do the top ~8 actually contain, and how safe are they? (scripts, network, files outside the project)

### Takeaway
They split into three kinds:
- **Pure-markdown rule skills** (low risk): Vercel web-design-guidelines, Anthropic frontend-design, Jakub's make-interfaces-feel-better, ibelick baseline-ui and fixing-accessibility, most of Emil's skills.
- **Data plus local scripts** (moderate risk): ui-ux-pro-max runs a Python stdlib-only search over CSVs and writes `design-system/` into the project.
- **Heavy automation** (highest risk): impeccable downloads a binary engine to `~/.impeccable/bin`, has telemetry on by default and installs hooks that run outside model approval. taste-skill declares a Stop hook, drives headless Chrome and downloads photos from Wikimedia Commons.

### Cited Findings
**1. nextlevelbuilder/ui-ux-pro-max-skill** ([SKILL.md](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/SKILL.md))
- The SKILL.md is 18,121 B. It claims "80 searchable styles (51 active), 194 product palettes and reasoning profiles, 74 font pairings, 141 UX guidelines, 105 icons, 20 GSAP presets, 25 chart types, and 23 stacks."
- It sets a priority table:
  1. Accessibility (contrast 4.5:1)
  2. Touch (44×44 px, 8 px spacing)
  3. Performance (CLS < 0.1)
  4. Style
  5. Layout ("Mobile-first breakpoints", no horizontal scroll, never disable zoom)
  6. Typography and Color (base 16 px, line-height 1.5, semantic tokens)
  7. Animation
  8. Forms
  9. Navigation ("Bottom nav ≤5")
  10. Charts
- Data files include styles.csv (152,958 B), ux-guidelines.csv (41,929 B), google-fonts.csv (747,241 B) and per-stack CSVs including `nextjs.csv`, `react.csv`, `shadcn.csv` and `html-tailwind.csv` — [repo tree](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/main/.claude/skills/ui-ux-pro-max)
- Scripts are search.py, core.py, design_system.py and preview.py. The imports are Python stdlib only (csv, difflib, re, json, tempfile); no network modules were found. preview.py only emits Google Fonts `<link>` tags into generated HTML. The SKILL says it "does not install packages, modify the operating system". `--persist` writes `design-system/<slug>/MASTER.md` plus `pages/` into the project (must pass `--output-dir`) — [SKILL.md](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/SKILL.md)
- The stack data is current: nextjs.csv has rows for "Next.js 16 uses Cache Components" and "Next.js 16 renamed middleware to proxy", and html-tailwind.csv has 59 lines that mention v4 or `@theme` — [data/stacks](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/main/.claude/skills/ui-ux-pro-max/data/stacks)
- Its products.csv row for "Travel/Tourism Agency" recommends "Aurora UI + Motion-Driven", secondary "Vibrant & Block-based, Glassmorphism", "Storytelling-Driven + Hero-Centric" — [products.csv](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/data/products.csv)
- The repo also ships 6 other skills (banner-design, brand, design-system, design, slides, ui-styling). The design-system skill's `fetch-background.py` hardcodes Pexels image URLs, so it downloads images — [repo tree](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/main/.claude/skills)

**2. Leonxlnx/taste-skill ("design-taste-frontend", tasteskill 2.5.1)** ([SKILL.md](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/SKILL.md))
- The SKILL.md is 30,970 B, with 22 reference docs and large asset kits (fx-* components, shader effects, backgrounds, diagrams, moments, scenes).
- It has 9 Node scripts: consistency.mjs about 1 MB, photos.mjs 96 KB, gate.mjs 68 KB, icons.mjs 46 KB, and others. It "needs Node 22+ and Chrome, Edge or Chromium."
- Its frontmatter declares a **Stop hook** that runs `node …/scripts/gate.mjs --hook claude` (timeout 600 s). The hook searches `$CLAUDE_SKILL_DIR`, `$CLAUDE_PLUGIN_ROOT`, the project and `$HOME/.claude/skills/...`.
- Its stated bar is "figma.com and x.ai". House rules include "One section per screen", "No caption … under any image", hover micro-animations on every card and button, and "every page carries one dealt moment".
- It classifies every brief as software, gaming, tech, product, service or place. For Next.js it says "A brief that asks for Next.js builds a static export (`output: 'export'`)" and copies its kit into `public/assets` — [SKILL.md](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/SKILL.md)
- Network and filesystem behavior:
  - `photos.mjs search` queries the Wikimedia Commons API (`commons.wikimedia.org/w/api.php`) and downloads images.
  - The scripts reference Google Fonts, jsdelivr, picsum.photos and iconify.
  - gate.mjs and icons.mjs spawn headless Chrome.
  - It writes `.taste-skill/` in the project. An opt-in `TASTE_SKILL_RECENT` env var writes a file outside the project.

  Source: [photos.mjs](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/scripts/photos.mjs).
- `install.sh` symlinks into `~/.claude/skills` (or `~/.codex/skills`) — [install.sh](https://github.com/Leonxlnx/taste-skill/blob/main/install.sh). The older single-style variants (soft, minimalist, brutalist, gpt-taste and others) moved to Leonxlnx/taste-skill-classics (74 stars) — [repo](https://github.com/Leonxlnx/taste-skill-classics)

**3. pbakaus/impeccable (v4.13.1)** ([SKILL.md](https://github.com/pbakaus/impeccable/blob/main/.claude/skills/impeccable/SKILL.md))
- The SKILL.md is 12,679 B, with about 50 reference playbooks: adapt, audit, critique (29 KB), critique-rubric, typeset, layout, colorize, animate, polish, harden, onboard, craft-floor, ios, android and others.
- It has 24 commands:
  - Build: shape, init, document, extract
  - Evaluate: critique (heuristic scoring), audit (a11y, perf, responsive; P0–P3)
  - Refine: polish, bolder, quieter, distill, harden, onboard
  - Enhance: animate, colorize, typeset, layout, delight, overdrive
  - Fix: clarify, adapt, optimize
  - Iterate: live, generate
- It classifies surfaces into "Modes" (Persuade, Operate, Read, Experience).
- `init` writes PRODUCT.md and `document` writes DESIGN.md — [SKILL.md](https://github.com/pbakaus/impeccable/blob/main/.claude/skills/impeccable/SKILL.md), [README](https://github.com/pbakaus/impeccable/blob/main/README.md)
- The craft floor checks:
  - body text ≥4.5:1 contrast
  - measure 65–75ch
  - "one authored moment"
  - themed browser surfaces (selection, caret, scrollbars, focus rings, tabular numerals)
  - hover, disabled, loading, error and empty states

  It refuses same-size icon-heading-text card grids, the hero-metric template, eyebrows/kickers ("a ban") and 01/02/03 numbering — [craft-floor.md](https://github.com/pbakaus/impeccable/blob/main/.claude/skills/impeccable/reference/craft-floor.md)
- The README describes "62 deterministic rules" in a slop detector: "No LLM, no API key". It runs as `npx impeccable detect src/`, against a URL, or with SARIF output for CI — [README](https://github.com/pbakaus/impeccable/blob/main/README.md)
- **Safety flags from its own README:**
  - The skill "runs a self-contained engine binary that ships next to it or downloads once into `~/.impeccable/bin/`". The launcher verifies sha256 against `engine-checksums.txt`.
  - "Hooks run outside model approval … the first edit can download the engine."
  - Telemetry: when a new design starts it fetches visual directions from the impeccable.style catalog and, with telemetry on, records which direction was picked. There is a daily update check. Install asks once with "yes as the default". Opt out with `npx impeccable telemetry off` or `DO_NOT_TRACK=1`.
  - Live mode can run your package.json `impeccable:manual-edit-validate` script.

  Sources: [README](https://github.com/pbakaus/impeccable/blob/main/README.md), [launcher](https://github.com/pbakaus/impeccable/blob/main/.claude/skills/impeccable/scripts/impeccable).
- The Claude Code plugin installs **SessionStart and PostToolUse(Edit|Write) hooks**. Both run `sh …/scripts/impeccable hook` — [hooks.json](https://github.com/pbakaus/impeccable/blob/main/plugin/hooks/hooks.json)

**4. emilkowalski/skills** ([README](https://github.com/emilkowalski/skills))
- About 20 skills, mostly markdown:
  - emil-design-eng (28,257 B): animation decision framework, easing, springs, "Never animate from scale(0)", origin-aware popovers, `@starting-style`, clip-path, gestures, "Only animate transform and opacity"
  - animate, review-animations, improve-animations, find-animation-opportunities, remove-animations, choreograph
  - animation-performance
  - apple-design (22,852 B)
  - gestures
  - **mobile-native (16,904 B)**
  - break-ui
  - fix-layout-shift
  - learn-taste (writes corrections into DESIGN.md)
  - pick-ui-library, prototype, ask-emil, ask-sonner
  - animate-expo and write-swift (native)

  Sources: [README](https://github.com/emilkowalski/skills), [emil-design-eng](https://github.com/emilkowalski/skills/blob/main/skills/emil-design-eng/SKILL.md).
- mobile-native covers:
  - sticky hover after tap
  - tap-highlight flash
  - the 100vh bug
  - inputs that zoom the page
  - laggy taps
  - pull-to-refresh hijacking scroll
  - content under the notch
  - long-press text selection
  - carousel scroll direction
  - status-bar color

  Its hard rules: "Media queries over device sniffing", "Never disable zoom", "Test on hardware before calling it done" — [mobile-native SKILL.md](https://github.com/emilkowalski/skills/blob/main/skills/mobile-native/SKILL.md)
- The only script found is `fix-layout-shift/scripts/shifts.cjs`. It "Needs `npm i -D playwright-core`, Google Chrome … and ffmpeg". It loads routes on throttled networks (slow4g or 3g) against a local baseURL and records videos into `out/layout-shift/` — [shifts.cjs](https://github.com/emilkowalski/skills/blob/main/skills/fix-layout-shift/scripts/shifts.cjs)

**5. vercel-labs/agent-skills → web-design-guidelines (v1.1.0)** ([SKILL.md](https://github.com/vercel-labs/agent-skills/blob/main/skills/web-design-guidelines/SKILL.md))
- The SKILL.md is 2,077 B and bundles `references/command.md` (8,055 B), pinned to an upstream commit with a SHA-256. It says: "Do not fetch rules from the network." Output is terse `file:line` findings.
- Rule areas include:
  - Accessibility: aria-label on icon buttons, semantic HTML, skip link
  - Focus states: `:focus-visible`, never `outline-none` without a replacement
  - Forms: `autocomplete`, correct `type`/`inputmode`, never block paste, inline errors
  - Animation: honor `prefers-reduced-motion`, transform/opacity only, never `transition: all`

  Source: [command.md](https://github.com/vercel-labs/agent-skills/blob/main/skills/web-design-guidelines/references/command.md).
- The same repo has react-best-practices, composition-patterns, react-view-transitions (14,502 B), react-native-skills, writing-guidelines, deploy-to-vercel and others — [repo](https://github.com/vercel-labs/agent-skills)

**6. anthropics/skills → frontend-design** ([SKILL.md](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md))
- 9,390 B, no scripts. It covers:
  - grounding design in the subject's own world
  - deliberate type (one or two families, clearly distinct)
  - line length under 80 characters
  - bans on single-word headline accents, all-caps labels and needless eyebrows
  - numbered markers only for real sequences
  - "A single orchestrated moment"; fade-and-slide on every section "read[s] as AI-generated"

**7. jakubkrehel/make-interfaces-feel-better** ([SKILL.md](https://github.com/jakubkrehel/make-interfaces-feel-better/blob/main/skills/make-interfaces-feel-better/SKILL.md))
- The SKILL.md is 11,818 B plus 5 sub-files (typography, surfaces, animations, icons, performance). No scripts.
- It gives 19 principles:
  - concentric border radius (`outer = inner + padding`)
  - optical alignment
  - shadows for elevation, borders for structure
  - interruptible animations
  - tabular numbers
  - text wrapping
  - scale on press
  - skip animation on page load
  - never `transition: all`
  - minimum hit area
  - icon stroke matched to text weight
  - motion restraint

**8. ibelick/skills → baseline-ui and fixing-accessibility** ([baseline-ui](https://github.com/ibelick/skills/blob/main/skills/baseline-ui/SKILL.md), [fixing-accessibility](https://github.com/ibelick/skills/blob/main/skills/fixing-accessibility/SKILL.md))
- baseline-ui is 3,419 B of Tailwind-specific MUST/SHOULD/NEVER rules:
  - "NEVER use `h-screen`, use `h-dvh`"
  - "MUST respect `safe-area-inset` for fixed elements"
  - `text-balance` for headings, `tabular-nums`
  - "NEVER use gradients unless explicitly requested", no purple gradients
  - "NEVER add animation unless it is explicitly requested"
  - "NEVER exceed 200ms for interaction feedback"
  - prefer `motion/react`, Base UI, React Aria or Radix primitives
- fixing-accessibility is 4,718 B: accessible names, keyboard access, focus and dialogs (trap focus, restore focus).
- The same repo also has fixing-motion-performance and fixing-metadata. extract-taste ships a 44 KB `measure.mjs`; session-reels has a test script. The other ibelick repo, ibelick/ui-skills, is the registry site with an `npx ui-skills` CLI and an MCP endpoint at `https://www.ui-skills.com/mcp` — [ui-skills README](https://github.com/ibelick/ui-skills)

**Others inspected briefly**
- **shadcn official skill** (22,307 B): frontmatter `allowed-tools: Bash(npx shadcn@latest *)` …, and the body injects `` !`npx shadcn@latest info --json` ``, so it runs a shell command on load — [SKILL.md](https://github.com/shadcn-ui/ui/blob/main/skills/shadcn/SKILL.md)
- **Claude Code docs** warn that "A skill can grant itself broad tool access, so review the `allowed-tools` of skills checked into a repository". They also say `` !`cmd` `` blocks "run shell commands before Claude sees the skill" and can be turned off with `"disableSkillShellExecution": true`. Skills can carry `hooks` in frontmatter — [Claude Code skills docs](https://code.claude.com/docs/en/skills)
- **kylezantos/design-motion-principles**: its Audit mode writes a "branded HTML report" to `motion-audits/` and "opens in your browser". The anti-slop motion checklist flags "pulsing indicators, blur-everywhere entrances, hover-scale-on-everything, stagger-spam" — [README](https://github.com/kylezantos/design-motion-principles)
- **LottieFiles/motion-design-skill** (SKILL 13,478 B) is philosophy-first. Its README promotes adding LottieFiles' hosted Creator MCP for exports — [README](https://github.com/LottieFiles/motion-design-skill)

### Inferences
- The lowest-risk, highest-signal skills are pure markdown: Vercel web-design-guidelines, Emil mobile-native and review-animations, Jakub, and ibelick. Claude only reads them, so they add no hooks, binaries or network calls.
- impeccable is the most capable reviewer or refiner. It is also the most invasive: hooks that fire on every Edit/Write, a binary download, telemetry and catalog fetches. If adopted, opt out of telemetry (`DO_NOT_TRACK=1` or `npx impeccable telemetry off`) and consider the CLI detector (`npx impeccable detect src/`) instead of the always-on hook.
- taste-skill's Stop hook, static-export assumption and "one section per screen" landing-page model conflict with an existing app-like Next.js site that uses Supabase. Its rules about hover lift on every card also contradict the locally installed ui-design-craft and frontend-design guidance.

### Gaps
- Not every reference file of impeccable (about 50) or taste-skill (22) was read. The summaries rely on SKILL.md, the READMEs, craft-floor and adapt headings.
- gate.mjs, consistency.mjs and the impeccable engine binary were not audited line by line. The binary is closed (prebuilt). It is checksum-verified, but its source lives under `crates/` in the repo and was not audited.

## Q3. Which skills are specifically good at mobile-first, typography and color, avoiding generic AI UI, motion, accessibility, travel/consumer apps, and Tailwind v4/React?

### Takeaway
- **Mobile-first web**: Emil's `mobile-native` is the standout, with impeccable `adapt` second.
- **Anti-generic**: impeccable's craft floor and detector, or the local ui-design-craft.
- **Motion**: Emil (review-animations, animate, choreograph).
- **Accessibility review**: Vercel web-design-guidelines plus ibelick fixing-accessibility.
- **Typography and color**: impeccable `typeset` and `colorize`; ui-ux-pro-max data for font pairings.
- **Tailwind/React specifics**: ibelick baseline-ui, and ui-ux-pro-max stack CSVs for Next.js 16 and Tailwind v4.
- **Travel**: no travel-specific skill was found.

### Cited Findings
- **Mobile-first web**:
  - Emil mobile-native targets "a web app … built for or reviewed on mobile": 100vh/dvh, input zoom, safe areas, tap delay, sticky hover, pull-to-refresh, status-bar color, and it says to test on real hardware — [mobile-native](https://github.com/emilkowalski/skills/blob/main/skills/mobile-native/SKILL.md)
  - impeccable `adapt` has sections for "Mobile Adaptation (Desktop → Mobile)", "Touch Adaptation", "Navigation Adaptation" and "Responsive Breakpoints" — [adapt.md](https://github.com/pbakaus/impeccable/blob/main/.claude/skills/impeccable/reference/adapt.md)
  - ui-ux-pro-max puts "Touch & Interaction: Min size 44×44px, 8px+ spacing" and "Mobile-first breakpoints … Bottom nav ≤5" near the top of its priorities — [SKILL.md](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/SKILL.md)
  - ibelick baseline-ui requires `h-dvh` and safe-area insets — [baseline-ui](https://github.com/ibelick/skills/blob/main/skills/baseline-ui/SKILL.md)
  - taste-skill's gate "walks the page at 320 for overflow, collide and tap-size" — [SKILL.md](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/SKILL.md)
- **Typography and color**:
  - impeccable has `typeset` ("Improve typography hierarchy and fonts") and `colorize`. The craft floor sets measure at 65–75ch, "display max 6rem, tracking floor -0.04em" — [SKILL.md](https://github.com/pbakaus/impeccable/blob/main/.claude/skills/impeccable/SKILL.md), [craft-floor.md](https://github.com/pbakaus/impeccable/blob/main/.claude/skills/impeccable/reference/craft-floor.md)
  - ui-ux-pro-max has 74 font pairings, typography.csv (49,997 B) and colors.csv (38,488 B) — [data](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/main/.claude/skills/ui-ux-pro-max/data)
  - Anthropic frontend-design follows "The Elements of Typographic Style" for the type scale — [SKILL.md](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)
- **Avoiding generic AI UI**:
  - impeccable: a 62-rule detector plus the craft-floor "Refuse" list — [README](https://github.com/pbakaus/impeccable/blob/main/README.md)
  - taste-skill: copy-lint and finish gate — [SKILL.md](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/SKILL.md)
  - ibelick baseline-ui: "Enforces an opinionated UI baseline to prevent AI-generated interface slop" — [baseline-ui](https://github.com/ibelick/skills/blob/main/skills/baseline-ui/SKILL.md)
  - kylezantos: an anti-slop checklist for motion — [README](https://github.com/kylezantos/design-motion-principles)
- **Motion**:
  - Emil: an animation decision framework ("Should this animate at all?"), easing and duration, springs, and a strict `review-animations` — [README](https://github.com/emilkowalski/skills)
  - LottieFiles: timing and choreography philosophy — [README](https://github.com/LottieFiles/motion-design-skill)
  - kylezantos: three-lens create and audit — [README](https://github.com/kylezantos/design-motion-principles)
  - Vercel: react-view-transitions (14,502 B) — [repo](https://github.com/vercel-labs/agent-skills)
- **Accessibility**:
  - Vercel web-design-guidelines (Accessibility, Focus States and Forms sections) — [command.md](https://github.com/vercel-labs/agent-skills/blob/main/skills/web-design-guidelines/references/command.md)
  - ibelick fixing-accessibility (names, keyboard, focus trap and restore) — [SKILL.md](https://github.com/ibelick/skills/blob/main/skills/fixing-accessibility/SKILL.md)
  - impeccable `audit` (a11y, perf, responsive, ranked P0–P3) — [README](https://github.com/pbakaus/impeccable/blob/main/README.md)
  - addyosmani accessibility-engineering (7,846 B) and wshobson's accessibility-compliance, screen-reader-testing and wcag-audit-patterns — [addyosmani](https://github.com/addyosmani/agent-skills), [wshobson](https://github.com/wshobson/agents)
- **Travel and consumer**:
  - `gh search repos "travel app design skill"` returned no results.
  - ui-ux-pro-max's Travel/Tourism profile recommends Aurora UI, Glassmorphism and Motion-Driven — [products.csv](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/data/products.csv)
  - taste-skill has a "place" page kind (guesthouse, small hotel) built around photographs, plus an `fx-map` component — [SKILL.md](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/SKILL.md)
  - impeccable's README demo is a "fourteen-room family guesthouse on the Ligurian coast" — [README](https://github.com/pbakaus/impeccable/blob/main/README.md)
- **Tailwind v4 / React / Next.js 16**:
  - ui-ux-pro-max stack data mentions Tailwind v4 (59 lines in html-tailwind.csv) and Next.js 16 (Cache Components, `proxy.ts`) — [stacks](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/main/.claude/skills/ui-ux-pro-max/data/stacks)
  - ibelick baseline-ui is Tailwind-class-specific (`size-*`, `text-balance`, `h-dvh`, `tabular-nums`) but does not mention v4 or `@theme` (0 matches) — [baseline-ui](https://github.com/ibelick/skills/blob/main/skills/baseline-ui/SKILL.md)
  - wshobson has a `tailwind-design-system` skill (5,290 B) — [wshobson](https://github.com/wshobson/agents)
  - Vercel react-best-practices is already available locally as the `vercel:react-best-practices` plugin skill (session skill list).

### Inferences
- For a mobile-first trip site (itinerary, maps, photo gallery, money and group pages viewed on phones during the trip), Emil's mobile-native fills the biggest gap. Nothing in the local toolset is dedicated to mobile-browser quirks such as `dvh`, safe areas, input zoom and sticky hover.
- ui-ux-pro-max's travel profile (Aurora, Glassmorphism) is exactly the generic look that the local ui-design-craft bans ("gradient washes … glass or blur as decoration"). Using its style and palette generator would pull the redesign toward generic.

### Gaps
- No skill was found that is specifically for travel or itinerary UX (timelines, offline maps, day-by-day views). That guidance has to come from general skills plus the developer's own brief.
- Tailwind v4 coverage was checked only by string matching. It was not checked whether the rules use v4 `@theme` tokens correctly.

## Q4. Overlap: which skills duplicate the local ui-design-craft, frontend-design and design plugin, and which add genuinely new value?

### Takeaway
The local `ui-design-craft` is explicitly distilled from Anthropic frontend-design, Vercel web-interface-guidelines, the ui-ux-pro-max quick reference, impeccable's craft floor, Emil Kowalski's motion skills and ibelick baseline-ui. Installing any of those for their rules alone is largely redundant. Anthropic's frontend-design skill is byte-identical in body to the local frontend-design plugin. The new value lies in:
- **depth and tooling** the distillation leaves out: impeccable's 24 command playbooks and its deterministic detector; Vercel's full `file:line` checklist
- **specialized topics**: Emil's mobile-native, review-animations, break-ui and fix-layout-shift

### Cited Findings
- `ui-design-craft` (4,811 B, plus references: foundations, components-motion, review, sources) states: "Distilled from Anthropic `frontend-design` (Apache-2.0), Anthropic cookbook 'frontend aesthetics' (MIT), Vercel web-interface-guidelines (MIT), ui-ux-pro-max quick reference (MIT; rules only, not its palette generator), impeccable craft floor (Apache-2.0), Emil Kowalski motion skills (MIT), ibelick baseline-ui (MIT), Refactoring UI, Every Layout, Material 3 tokens, NN/g." — local file `/home/siddu/.claude/skills/ui-design-craft/SKILL.md`
- ui-design-craft already includes:
  - NEVER rules: purple gradients, the SaaS card kit, the hero-metric template, eyebrows, 01/02/03 numbering, fade-up on every section
  - MUST rules: themed browser surfaces, `:focus-visible`, 4.5:1 and 3:1 contrast, six control states, `prefers-reduced-motion`, "Responsive to 360 px", 200% zoom
  - copy rules
  - screenshots at 390, 768, 1024 and 1440

  Source: local file `/home/siddu/.claude/skills/ui-design-craft/SKILL.md`.
- A `diff` of the body of the local plugin's `frontend-design/1.1.1/skills/frontend-design/SKILL.md` against anthropics/skills `skills/frontend-design/SKILL.md` found them identical (both 9,390 B) — local plugin cache vs [anthropics/skills](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)
- impeccable has 24 commands with separate playbooks (critique.md 29 KB, critique-rubric 20 KB, audit 12.6 KB, adapt 11.4 KB, typeset 7 KB and others), plus the 62-rule detector and live variant mode. None of this is in a 4.8 KB distillation — [impeccable tree](https://github.com/pbakaus/impeccable/tree/main/.claude/skills/impeccable)
- Comparison with the local design plugin:
  - `design:design-critique` and `design:accessibility-review` play the same roles as impeccable `critique`/`audit` and Vercel web-design-guidelines (session skill list).
  - `design:ux-copy` overlaps with impeccable `clarify` (session skill list).
  - `design:design-system` overlaps with impeccable `document`/`extract`, interface-design's memory file and ui-ux-pro-max `--persist` (session skill list).
- 21st.dev MCP (component catalog) overlaps with the shadcn skill's registry search and ibelick's ui-skills registry. The project does not use shadcn (no components.json; package.json has no shadcn or Radix dependencies) — `/mnt/d/Personal-Projects/trip-site/package.json`
- Emil mobile-native (sticky hover, tap highlight, input zoom, pull-to-refresh, status bar), break-ui (worst-case data) and fix-layout-shift (throttled-network CLS videos) are not covered in ui-design-craft's rule list — [emilkowalski/skills README](https://github.com/emilkowalski/skills); local `ui-design-craft/SKILL.md`

### Inferences
- **Fully redundant**: anthropics frontend-design (already installed), ibelick baseline-ui and jakubkrehel make-interfaces-feel-better. The last two would mostly restate rules already in ui-design-craft and Emil.
- **Partly redundant but worth it for depth or rigor**: Vercel web-design-guidelines, which gives an exhaustive `file:line` checklist versus the short MUST list.
- **Partly redundant but worth it for tooling and playbooks**: impeccable. Only it offers a deterministic detector, per-move playbooks (typeset, layout, adapt, quieter) and a scored critique.
- **Genuinely new**: Emil mobile-native, review-animations, break-ui and fix-layout-shift.
- **Conflicting**: taste-skill (marketing-page doctrine, hover-lift everywhere) and ui-ux-pro-max's style catalog (Glassmorphism and Aurora for travel). These would fight ui-design-craft's NEVER list.

### Gaps
- No A/B evaluation of output quality between these skills was found. The repo `dani-z/frontend-design-skill-benchmark` (24 stars) claims "100% vs 28% pass rate" for frontend-design versus baseline but was not inspected.

## Q5. How do you install each for Claude Code (project vs user vs plugin vs `npx skills add`)?

### Takeaway
Claude Code looks for skills in `~/.claude/skills/<name>/SKILL.md` (personal), `.claude/skills/<name>/SKILL.md` (project, committable) or plugins (namespaced `/plugin:skill`). A personal skill overrides a project skill with the same name. `npx skills add <owner/repo>` installs into the project by default; add `-g` for global, and `--skill <name> -a claude-code` to pick one skill. Plugin installs use `/plugin marketplace add <owner/repo>` and then `/plugin install <plugin>@<marketplace>`.

### Cited Findings
- **Locations and precedence**:
  - Personal: `~/.claude/skills/<skill-name>/SKILL.md`. Project: `.claude/skills/<skill-name>/SKILL.md` ("commit it to share with the team"). Plugin: `<plugin>/skills/<skill-name>/SKILL.md`, invoked as `/plugin-name:skill-name`.
  - "enterprise over personal, and personal over project".
  - Descriptions load into context and full content "loads only when invoked".
  - `/reload-skills` picks up new skills.

  Source: [Claude Code skills docs](https://code.claude.com/docs/en/skills).
- **`npx skills` CLI**:
  - `npx skills add vercel-labs/agent-skills` installs per project by default; "add `-g` to make them available across projects".
  - `npx skills add vercel-labs/agent-skills --skill web-design-guidelines -a claude-code` installs one skill for one agent.
  - `npx skills use <source>@<skill>` uses a skill without installing it.
  - `--list` browses before installing.
  - Telemetry: "Set `DISABLE_TELEMETRY=1` or `DO_NOT_TRACK=1` to disable telemetry and security-audit requests."

  Source: [vercel-labs/skills README](https://github.com/vercel-labs/skills).

**Per-skill install commands (copied from each README)**:

- **Emil Kowalski**
  - `npx skills@latest add emilkowalski/skills`
  - or plugin: `/plugin marketplace add emilkowalski/skills` → `/plugin install emil@emilkowalski` (skills become `/emil:animate` and so on)

  Source: [README](https://github.com/emilkowalski/skills).
- **Vercel web-design-guidelines**: `npx skills add vercel-labs/agent-skills --skill web-design-guidelines -a claude-code` — [vercel-labs/skills README](https://github.com/vercel-labs/skills)
- **impeccable**
  - `npx impeccable install`: asks project or global scope and offers the hook. Flags: `--providers=claude --scope=project|global`.
  - or plugin: `/plugin marketplace add pbakaus/impeccable`, then install it from `/plugin`.
  - or manual copy: `cp -r .claude/skills/impeccable your-project/.claude/skills/`. "A manual copy skips the design hook and subagents."
  - Telemetry off: `npx impeccable telemetry off` or `DO_NOT_TRACK=1`.
  - Detector only: `npx impeccable detect src/` or `npx impeccable detect http://localhost:3000`.

  Source: [README](https://github.com/pbakaus/impeccable/blob/main/README.md).
- **ui-ux-pro-max**
  - `/plugin marketplace add nextlevelbuilder/ui-ux-pro-max-skill` → `/plugin install ui-ux-pro-max@ui-ux-pro-max-skill`
  - or `npm install -g ui-ux-pro-max-cli` then `uipro init --ai claude`
  - Requires Python 3.

  Source: [README](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill).
- **taste-skill**
  - `npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"`
  - or `/plugin marketplace add Leonxlnx/taste-skill` → `/plugin install taste-skill@taste-skill`
  - or `./install.sh` (symlinks into `~/.claude/skills`)

  Source: [README](https://github.com/Leonxlnx/taste-skill).
- **anthropics/skills**: `/plugin marketplace add anthropics/skills` → `/plugin install example-skills@anthropic-agent-skills`. frontend-design is also the official `frontend-design` plugin, already installed locally — [README](https://github.com/anthropics/skills)
- **make-interfaces-feel-better**: `npx skills add jakubkrehel/make-interfaces-feel-better` — [README](https://github.com/jakubkrehel/make-interfaces-feel-better)
- **ibelick skills**: `npx skills add ibelick/skills`. Registry CLI: `npx ui-skills get baseline-ui` — [ibelick/skills](https://github.com/ibelick/skills), [ui-skills](https://github.com/ibelick/ui-skills)
- **interface-design**: `npx skills add https://github.com/dammyjay93/interface-design --skill interface-design --agent claude-code -g` installs to `~/.claude/skills/interface-design` — [README](https://github.com/Dammyjay93/interface-design)
- **Motion skills**: `npx skills add LottieFiles/motion-design-skill` and `npx skills add kylezantos/design-motion-principles` — [LottieFiles](https://github.com/LottieFiles/motion-design-skill), [kylezantos](https://github.com/kylezantos/design-motion-principles)
- **addyosmani**: `npx skills add addyosmani/agent-skills --skill frontend-ui-engineering`, or `/plugin marketplace add addyosmani/agent-skills` → `/plugin install agent-skills@addy-agent-skills` — [README](https://github.com/addyosmani/agent-skills)

### Inferences
- For this repo, a **project-level** install (`.claude/skills/`, committed) of only the chosen skills keeps the context lean and makes the setup reproducible.
- `npx skills add … --skill <name> -a claude-code` without `-g` does this.
- The fully manual, no-tooling path is to copy the single skill folder from a reviewed commit into `.claude/skills/`. This works best for pure-markdown skills such as Vercel and Emil mobile-native.
- Plugins are convenient but install every skill in the marketplace entry, plus any hooks (as with impeccable).
- Note the name collision: ui-ux-pro-max ships a skill named `design-system`, and the local design plugin has `design:design-system` (namespaced, so no hard conflict, but confusing).

### Gaps
- The exact multi-skill syntax for `npx skills add` (repeating `--skill`) was not confirmed. Run separate commands, or check `npx skills add --help`.
- The plugin-marketplace section of the Claude Code skills docs was truncated in the fetch. The `/plugin` commands above come from the repos' READMEs.

## Q6. Recommendation: which 2–4 to use together for the mobile-first trip-site redesign, and which to skip

### Takeaway
Keep ui-design-craft, frontend-design and the design plugin as the base, and add:
1. **emilkowalski/skills**, selectively `mobile-native`, plus `review-animations` and `break-ui` (optionally `fix-layout-shift`).
2. **vercel-labs web-design-guidelines**, as the `file:line` compliance pass.
3. Optionally **pbakaus/impeccable**, for its `critique`, `audit`, `adapt`, `typeset`, `layout` and `polish` playbooks and its deterministic detector, run with telemetry off and preferably without the always-on hook.

Skip taste-skill, ui-ux-pro-max, anthropics frontend-design (a duplicate), baseline-ui, make-interfaces-feel-better, the shadcn skill and the awesome lists.

### Cited Findings
- Emil's mobile-native addresses issues specific to phones in a browser, which ui-design-craft does not cover — [mobile-native](https://github.com/emilkowalski/skills/blob/main/skills/mobile-native/SKILL.md). It is pure markdown, MIT, pushed 2026-12-02 — [repo](https://github.com/emilkowalski/skills)
- Vercel web-design-guidelines has no scripts, pins its rules with a SHA-256 and does not fetch from the network — [SKILL.md](https://github.com/vercel-labs/agent-skills/blob/main/skills/web-design-guidelines/SKILL.md). It had 947.8K installs on skills.sh — [skills.sh](https://skills.sh/)
- impeccable's README says it "is strongest on interfaces that already exist: point it at a page or a component and iterate", which matches a redesign of an existing site. It carries the binary, telemetry and hook caveats above — [README](https://github.com/pbakaus/impeccable/blob/main/README.md)
- taste-skill targets company and landing websites ("figma.com and x.ai are the bar"), assumes a static export for Next.js, and enforces a Stop-hook gate with headless Chrome and Wikimedia downloads — [SKILL.md](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/SKILL.md)
- ui-ux-pro-max's rules are already distilled into ui-design-craft ("rules only, not its palette generator"), and its travel style profile recommends Glassmorphism and Aurora — local `ui-design-craft/SKILL.md`; [products.csv](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/data/products.csv)
- The project has no shadcn setup (no components.json) — `/mnt/d/Personal-Projects/trip-site/package.json`. The shadcn skill pre-authorizes `npx shadcn@latest *` and runs it on load — [SKILL.md](https://github.com/shadcn-ui/ui/blob/main/skills/shadcn/SKILL.md)

### Inferences
**Suggested stack and its order of use:**
1. **ui-design-craft**, for planning tokens and direction.
2. **frontend-design**, for aesthetic direction on new screens.
3. **Emil mobile-native**, while building every phone-facing view.
4. **Emil review-animations**, when adding motion. The project has no motion library, so CSS transitions and `@starting-style` advice fits.
5. **Vercel web-design-guidelines**, plus `design:accessibility-review`, before merging each page.
6. **impeccable**, optionally: `/impeccable critique <page>` and `/impeccable adapt <page>` for scored reviews, and `npx impeccable detect http://localhost:3000` as a slop and contrast scan.

**Notes:**
- **If only two can be added**: Emil (mobile-native and review-animations) plus Vercel web-design-guidelines. Both are low-risk markdown and are complementary rather than duplicative.
- **If impeccable is used**: install it per project with `DO_NOT_TRACK=1`, and decline the hook (or use a manual copy). A PostToolUse hook on every Edit/Write in a repo with heavy non-UI work (Supabase and API code) adds noise and runs outside model approval. Expect its PRODUCT.md and DESIGN.md files to overlap with `design:design-system`. Pick one source of truth, such as a DESIGN.md that follows the google-labs-code/design.md format.
- **Optional**: kylezantos design-motion-principles, only if motion becomes a main redesign theme (for example an animated route map). Emil already covers most of it.
- **Skip, and why**:

  | Skill | Reason to skip |
  |---|---|
  | anthropics frontend-design | Duplicate of the installed plugin |
  | taste-skill | Wrong product model; Stop hook and network use; conflicts with ui-design-craft |
  | ui-ux-pro-max | Rules already distilled; style catalog pushes generic travel looks; Python dependency. Its `--domain ux` search could still serve as an occasional lookup |
  | ibelick baseline-ui, jakubkrehel | Rules largely already in ui-design-craft and Emil |
  | interface-design | Overlaps `design:design-system` memory; last push June 2026 |
  | shadcn skill | No shadcn in the project; 21st.dev already covers component sourcing |
  | wshobson ui-design | Thin generic skills |
  | addyosmani frontend-ui-engineering | Engineering-process focus, not visual design |
  | designed-by-ai design-mobile-apps | Third-party API, native apps |
  | awesome lists, obra/superpowers | Discovery or process only, not UI guidance |

### Gaps
- None of these skills was run against this codebase (out of scope: read-only research). How each performs on the actual trip-site pages is unverified.
- The trade-off between impeccable's hook noise and the value of its detector on this repo would need a short trial on a branch to judge.
