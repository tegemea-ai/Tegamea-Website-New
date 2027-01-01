# Tegemea — Digital platform architecture

**Recorded:** 1 January 2027  
**Baseline:** `main` at `d2c1d73`  
**Status:** Description of the current system. Proposed splits are in `docs/migration/website-and-app-separation-analysis.md`.

The public website and the Operational Support Assessment currently ship as one Vite React application on one Netlify site. They are still two products.

## Products

| Product | Purpose | Runtime |
|---|---|---|
| Public website | Marketing, service explanation, retainer presentation, consultation booking, careers, insights. | Browser only. No server function. |
| Assessment web application | Guided operational-support conversation and on-screen recommendation. | Browser UI plus Netlify function `assessment-turn`, which calls OpenAI. |

The homepage currently hosts the assessment entry form. That is a website surface that starts the application. It is a product dependency, not evidence that the two products are one.

## Current runtime diagram

```text
Visitor browser
  ├─ tegemea.com/*          React SPA (Vite build)
  │    ├─ website routes    /, /services, /about, /insights, /join-us, /contact
  │    ├─ hidden routes     /recruitment, /consulting  → client redirect to /
  │    └─ /assessment       assessment UI
  │         ├─ sessionStorage  tegemea-assessment-session, tegemea-assessment-opening
  │         └─ POST /.netlify/functions/assessment-turn
  │
Netlify
  ├─ static dist/
  ├─ SPA rewrite /* → /index.html
  └─ function assessment-turn
       ├─ validate body, messages, rate limits
       ├─ OpenAI Responses API  (default model gpt-4.1-mini)
       └─ applyModelTurn → record, next question, completion

External
  ├─ Zoho Bookings embed on /contact
  ├─ Google Fonts, Tailwind CDN, Unsplash images
  └─ mailto:info@tegemea.com
```

## Frontend architecture

- Entry: `index.tsx` mounts `App` in `BrowserRouter`.
- `index.tsx` contains a preview-subpath basename heuristic. It treats a first path segment longer than 20 characters, or containing `-`, as a basename. That is leftover preview-host logic.
- Routing: `App.tsx`. Unknown paths render the homepage rather than a not-found page.
- Shared chrome: `Navbar`, `Footer`. Both wrap website and assessment routes.
- SEO: `useSEO` in `App.tsx` updates `document.title` and the meta description after navigation. Canonical and Open Graph tags in `index.html` are static and still use `tegemea.co.uk`.
- No global state library. Assessment state lives in React state plus `sessionStorage`.

## Assessment architecture

Authority is split:

| Concern | Owner |
|---|---|
| Language interpretation and a proposed next question | OpenAI, constrained by `ASSESSMENT_INSTRUCTIONS` and `ASSESSMENT_TURN_SCHEMA` |
| Fact extraction, corrections, labels, hours | Deterministic parsers in `applyTurn.ts`, `workingTime.ts`, `contextReply.ts` |
| Role hypothesis | `assessment/role/hypothesis.ts` |
| Recommendation copy | `assessment/role/recommend.ts` |
| Workload arithmetic | `assessment/workload/assess.ts` using approved anchors in `benchmarks.ts` |
| Live question choice | `essentialGaps`, `openWorkDrivers`, `composeAssistantReply` |
| Simulator question order | `nextQuestionId` and `assessment/simulator.ts`. **Not** the live path. |

The browser sends the whole record, transcript, and asked-question list on every turn. The server accepts a client record when a shallow shape check passes. There is no server session store.

## Data and storage

| Store | Contents | Lifetime |
|---|---|---|
| Browser `sessionStorage` key `tegemea-assessment-session` | Session version 2: messages, record, asked, pending, complete, opening note | Tab session |
| Browser `sessionStorage` key `tegemea-assessment-opening` | Homepage opening note | Tab session |
| React memory | Current conversation | Page lifetime |
| Server | None | Rate-limit counters live in function-instance memory and reset on cold start |
| Email / PDF / CRM | Not built | — |

## Configuration

Website configuration is source constants. Assessment configuration is Netlify environment variables listed in `docs/migration/technical-handover.md`.

`netlify.toml`:

- functions directory `netlify/functions`
- Netlify Dev: Vite on 3000, proxy 8888
- SPA redirect `/*` → `/index.html` 200

The tracked `_redirects` file is empty.

## Build and deploy coupling

One `npm run build` produces one `dist/` for both products. One Netlify site publishes that `dist/` and the assessment function. A website copy change and an assessment-rule change currently share:

- the same Git history
- the same production deploy
- the same rollback
- the same `index.html` shell, fonts, and Tailwind CDN
- the same Navbar and Footer

They do not share business rules. Assessment rules live under `assessment/` and `netlify/functions/`. Website commercial copy lives in `constants.tsx`, `constants/homepageContent.ts`, and page components.

## Trust boundaries

- The OpenAI key is intended to exist only in the Netlify function environment.
- Visitor text is untrusted. Current checks are size limits, schema validation, and “model numbers must appear in the visitor text”. There is no pre-model injection gate.
- The client-submitted record is not an authoritative server reconstruction.
- Assessment results can be altered in the browser until the next server turn.

## What this architecture does not yet provide

- Independent deploys for website and assessment.
- A server-authoritative assessment record.
- Privacy notice, consent, PDF, or email.
- Observability that distinguishes OpenAI 401, 404, 400, timeout, and empty output. All of those currently become HTTP 503.
- A documented rollback path.

See `docs/migration/website-and-app-separation-analysis.md` before any repository split.
