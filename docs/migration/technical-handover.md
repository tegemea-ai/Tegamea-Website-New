# Tegemea — Technical handover for Claude Code

**Handover date:** 1 January 2027  
**Exercise:** Documentation and audit only. No application code, prompts, models, assessment rules, domains, commits, pushes, or deploys were changed.  
**Audience:** The next AI development environment, starting with Claude Code.  
**Scope:** The whole Tegemea digital platform: the public website and the Operational Support Assessment web application.

This package is a controlled migration record. It is not an instruction to rebuild either product.

## How to read this package

The website and the assessment are two products that currently share one repository, one Netlify site, and one public domain. They have independent functionality and should be treated as independently maintainable products.

| Document | What it covers |
|---|---|
| This file | Repository, environment, commands, deployment, secrets names, documentation completeness, and the source-of-truth order. |
| `docs/migration/digital-platform-architecture.md` | Current architecture of both products and how they are deployed together. |
| `docs/migration/website-technical-handover.md` | Public website pages, routes, commercial content, forms, SEO, assets, and website defects. |
| `docs/migration/brand-and-design-system.md` | Brand, typography, colours, tokens, and reusable UI. |
| `docs/migration/website-and-app-separation-analysis.md` | Shared versus independent parts, and the proposed two-repository split. |
| `docs/migration/implemented-rules-inventory.md` | Assessment rules, locations, tests, limitations, and implementation status. |
| `docs/migration/ai-instructions-inventory.md` | Prompts, schemas, templates, fallbacks, and competing decision mechanisms. Original prompt text is preserved. |
| `docs/migration/regression-and-development-history.md` | Git history, resolved defects, protecting tests, and coverage gaps. |
| `docs/migration/known-issues-and-technical-debt.md` | Production 503 incident, model deprecation, incomplete work, and debt. |
| `docs/migration/claude-onboarding.md` | Safe takeover sequence for Claude Code. |

Existing assessment documents remain in force and are not rewritten here:

| Existing document | Role | Git status on 1 January 2027 |
|---|---|---|
| `docs/tegemea-assessment-specification-v1.md` | Intended assessment requirements, with current-implementation notes. | Modified in the working tree; not committed. |
| `docs/tegemea-requirements-audit-matrix.md` | What the source and tests actually do. | Modified in the working tree; not committed. |
| `docs/tegemea-decision-log.md` | Approved rules and decisions still requiring approval. | Untracked; not committed. |
| `docs/tegemea-development-roadmap.md` | Assessment phases. | Untracked; not committed. |
| `docs/tegemea-development-handover.md` | 13 December 2026 session handover. | Untracked; not committed. |
| `README.md` | Short local run and Netlify notes. Incomplete. | Committed. |

A separate Master Product Specification is being developed in ChatGPT. That document, once accepted by the product owner, is the intended source of product behaviour. It is **not** in this repository. Until it is supplied, Claude Code must not invent missing requirements, and must not treat current implementation as approved business intent.

## Source-of-truth order

1. Product-owner approval, recorded in a decision log or an accepted Master Product Specification.
2. Intended requirements in the accepted specification, including requirements the code does not yet meet.
3. Approved decisions in `docs/tegemea-decision-log.md`.
4. Current implementation, as evidence of what the software does today.
5. Tests, as protection for implemented behaviour. A passing test is not proof that the behaviour is the intended product rule.

Where code, website copy, and specification disagree, record the discrepancy. Do not silently “correct” one to match another.

## Repository and environment inventory

### Git

| Item | Value on 1 January 2027 |
|---|---|
| Workspace | `c:\Users\info\OneDrive\Documentos\Tegamea Website New` |
| Repository | Yes |
| Remote | `origin` → `https://github.com/tegemea-ai/Tegamea-Website-New.git` |
| GitHub visibility | The public GitHub page for `tegemea-ai/Tegamea-Website-New` is reachable. Private/public settings were not independently confirmed beyond that page. |
| Branch | `main`, tracking `origin/main`, up to date |
| HEAD | `d2c1d732cd7cdf82336e2f3086c63f6321508c2d` (`d2c1d73`) |
| HEAD subject | Stop asking for follow-up frequency once the work is understood, and keep a missing weekly range separate from the role. |
| HEAD date | 17 November 2026 |
| HEAD author | Abisola Ifasawo |
| Other local branch | `cursor/hide-homepage-testimonials` at `b71d5f0` (3 August 2026). Remote branch of the same name exists. |
| Unpushed commits | None on `main` |
| Application working tree | Clean. Last application commit remains `d2c1d73`. |
| Documentation working tree | Dirty. See the table above. A clone of `origin/main` will **not** contain the 13 December assessment documentation updates unless those files are committed first. |

`gh` is not installed in this environment, so GitHub branch protection, Actions, and deploy keys were not inspected.

### Structure

```text
/
  App.tsx, index.tsx, index.html, types.ts, constants.tsx
  constants/homepageContent.ts
  components/                  website pages and shared chrome
  components/home/             homepage and assessment preview
  components/assessment/       assessment UI
  assessment/                  assessment engine, prompts, tests
  netlify/functions/assessment-turn.ts
  public/                      logo, founder and stand photos, tool logos
  docs/                        assessment documentation; this migration package
  netlify.toml, vite.config.ts, tsconfig.json, package.json, package-lock.json
  metadata.json                legacy AI Studio metadata; unused by the app
  _redirects                   tracked, empty
  README.md
```

There is no `src/` directory, no CSS module system, no Tailwind config file, and no `CLAUDE.md` or `AGENTS.md`.

### Frameworks and versions

`package.json` name: `tegemea-website`. Private. Version `1.0.0`. `"type": "module"`.

| Package | Declared | Lockfile / installed on this machine |
|---|---|---|
| react | ^19.0.0 | 19.2.4 |
| react-dom | ^19.0.0 | 19.2.4 |
| react-router-dom | ^7.1.5 | 7.13.0 |
| openai | ^7.57.0 | 7.57.0 (Node >= 22) |
| vite | ^6.0.11 | 6.4.1 |
| vitest | ^3.2.7 | 3.2.7 |
| typescript | ^5.7.3 | 5.9.3 |
| @vitejs/plugin-react | ^4.3.4 | 4.7.0 |
| @types/react | ^19.0.0 | 19.2.14 |
| @types/node | ^26.6.6 | 26.6.6 |

This audit machine: Node `v24.13.1`, npm `11.8.0`. The OpenAI SDK requires Node 22 or later. Netlify’s production Node version was **not** inspected.

Styling is Tailwind via CDN (`https://cdn.tailwindcss.com?plugins=typography`) plus inline brand tokens in `index.html`. Fonts are Google Fonts: Inter and Playfair Display.

### Commands

Do not install dependencies as part of this handover. On this machine `node_modules` was already present.

| Purpose | Command |
|---|---|
| Local UI | `npm run dev` (Vite, port 3000) |
| Local UI plus functions | `npm run dev:netlify` (Netlify Dev on 8888, Vite target 3000) |
| Production build | `npm run build` → `dist/` |
| Preview build | `npm run preview` |
| Tests | `npm test` (`vitest run`) |
| Typecheck | `npx tsc --noEmit` (no npm script) |

Checks run on 1 January 2027 against the clean application tree at `d2c1d73`:

| Check | Result |
|---|---|
| Vitest 3.2.7 | 13 files, 99 tests, all passed. `turnHandler.test.ts` logs a recoverable 429 by design. |
| `tsc --noEmit` | Passed. |
| `vite build` | Passed. `dist/assets/index-8JGemNPK.js`, 337.87 kB (gzip 103.56 kB). |

These checks do not call OpenAI. They are not a live evaluation of tegemea.com.

### Deployment

| Item | Finding |
|---|---|
| Host | Netlify. Response headers include `Server: Netlify` and `X-Nf-Request-Id`. |
| Production site | `https://tegemea.com/` |
| www | `https://www.tegemea.com/` → 301 to `https://tegemea.com/` |
| Build | README: connect the repo to Netlify; build `npm run build`; publish `dist`. |
| SPA fallback | `netlify.toml` redirects `/*` to `/index.html` with status 200. |
| Functions | `netlify/functions`, esbuild bundler. Live turn: `POST /.netlify/functions/assessment-turn`. |
| Frontend on 1 January 2027 | Homepage and `/assessment` still reference `assets/index-8JGemNPK.js`, matching a production build of `d2c1d73`. |
| Function identity | The live function is running: `GET` returns 405 with the current handler message. A matching frontend hash still does not prove the function is this commit. Decision D-O10 remains open. |
| Published deploy date | The 27 December 2026 incident report recorded the published deployment as 17 November 2026. That was not re-checked in the Netlify dashboard on 1 January 2027. |
| `app.tegemea.com` | Does not resolve. |
| `tegemea.co.uk` | Returns a parking/lander redirect page, not the Tegemea site. Canonical tags in `index.html` still point at `https://tegemea.co.uk`. |

Netlify dashboard settings, environment-variable values, DNS records, and deploy logs were not opened. Secret values were not read.

### Environment variables

Names only. Values were not inspected. On this machine every name below was unset in the process environment. The repository `.env` file exists and is empty. `.env` is gitignored.

| Name | Where used | Purpose | Required? | Default in source |
|---|---|---|---|---|
| `OPENAI_API_KEY` | `netlify/functions/assessment-turn.ts` | Server-side OpenAI key. Must never enter the browser bundle. | Yes, for a live turn | None. Missing key returns 503 without the `assessment-turn failed` log line. |
| `OPENAI_ASSESSMENT_MODEL` | same | Model id for the Responses API. | No | `gpt-4.1-mini` |
| `OPENAI_REQUEST_TIMEOUT_MS` | same | Client timeout. | No | 20000 |
| `OPENAI_MAX_OUTPUT_TOKENS` | same | Output token cap. | No | 700 |
| `ASSESSMENT_RATE_LIMIT` | same | Per-caller requests per 10 minutes, in memory. | No | 20 |
| `ASSESSMENT_HOURLY_CALL_CAP` | same | Per-instance calls per hour, in memory. | No | 150 |

No website environment variables exist. Zoho Bookings URLs and contact details are hard-coded.

The 27 December investigation inferred that a production key value was present, because the logged 503 came from the catch path after the key check. Key validity remains unverified. Netlify production variable presence was not re-checked in the dashboard on 1 January 2027.

### Existing documentation completeness

| Area | Completeness |
|---|---|
| Assessment intended requirements | Substantial, in the working-tree specification. Not committed. Not the ChatGPT Master Product Specification. |
| Assessment implementation audit | Substantial working-tree matrix dated 13 December 2026. Live function still unverified at that date; this handover adds later production observations. |
| Decision log and roadmap | Present locally, untracked. |
| Website product specification | **Missing.** No website requirements document, content inventory, or design-system document existed before this package. |
| README | Minimal. Omits tests, Netlify functions, environment variable names, and the assessment. |
| Operational runbooks | Missing: incident response, model change, rollback, privacy, DNS. |
| Claude / agent instructions | Missing. |

## Current production incident — summary

On 1 January 2027 the live assessment still failed. A POST of the same example used on 27 December 2026 returned HTTP 503 in 955 ms, with the application JSON:

`{"ok":false,"error":"unavailable","message":"I couldn't continue just now. Your reply is still here, so you can try again."}`

Request id: `01MB90ZWP1TYKJTHEBP5BHKZP1`.

Changing development environment will not resolve this. Full findings, hypotheses, and outstanding diagnostics are in `docs/migration/known-issues-and-technical-debt.md`.

`gpt-4.1-mini` is deprecated. OpenAI’s deprecation table lists shutdown on **14 January 2027**, with recommended replacement `gpt-6-luna`. That replacement is not an approved Tegemea model decision.

## What this handover could not recover or verify

- The ChatGPT Master Product Specification.
- Netlify dashboard: function deploy hash, Node version, environment-variable presence, credit balance on 1 January 2027.
- OpenAI dashboard: prepaid balance, request logs, key status, whether production actually calls `gpt-4.1-mini`.
- The original OpenAI error code behind the 503.
- DNS registrar configuration, beyond observed HTTP behaviour.
- Whether GitHub `main` is protected.
- Live conversation quality, because the turn currently fails.
- Approval status of website prices, testimonials, privacy pages, and recruitment/consulting publication.

## Recommended first actions

These are recommendations for review. They are not approved implementation instructions.

1. Preserve the dirty documentation working tree. Do not discard the uncommitted assessment documents.
2. Supply the accepted Master Product Specification to Claude Code before any product change.
3. Diagnose the live 503 from Netlify and OpenAI dashboards. Do not start by changing models or prompts.
4. Establish a verified baseline: commit identity, tests, typecheck, build, and a recorded production check.
5. Keep website work and assessment work on separate change tracks, even while they still share a repository.
