# Tegemea — Website and application separation analysis

**Recorded:** 1 January 2027  
**Status:** Architectural assessment only. Two repositories, `app.tegemea.com`, and redirects are **proposals for review**, not approved implementation.

## Current relationship

The website and the assessment share one GitHub repository, one Vite build, one Netlify site, one domain, and one set of chrome components. They do not share business rules.

The homepage assessment preview is the main product join: it stores an opening note and sends the visitor to `/assessment`.

## Shared and independent parts

### Shared today

| Item | Why it is shared |
|---|---|
| `Navbar`, `Footer` | `App.tsx` wraps every route, including `/assessment`. |
| `index.html` | Fonts, Tailwind CDN, colour tokens, default meta tags. |
| Brand tokens | Both products use navy, gold, sand, Playfair, Inter. |
| React, Vite, TypeScript, Netlify | One toolchain and one deploy. |
| Domain `tegemea.com` | Assessment lives at `/assessment`. |
| Contact details | Footer on both products. |
| `SHOW_RECRUITMENT_AND_CONSULTING` | Website flag; assessment does not use it. |

### Independent today

| Website | Assessment |
|---|---|
| Marketing pages and retainer copy | Conversation engine, prompts, schema, role rules, benchmarks |
| Zoho Bookings | OpenAI function and environment variables |
| Insights content | `sessionStorage` assessment session |
| Careers mailto | Recommendation renderer |
| No automated tests | 99 Vitest tests |

### Cross-product dependencies

1. Homepage `AssessmentPreview` imports `OPENING_QUESTION`, `OPENING_EXAMPLE`, and `saveOpeningNote` from the assessment modules.
2. `/assessment` is a website route in the same SPA.
3. Assessment pages use website Navbar and Footer.
4. One Netlify deploy publishes both.
5. Assessment SEO title is set by the website `useSEO` helper.
6. A failed assessment turn is a production incident on the public domain.

## Shared configuration and environment

| Kind | Website | Assessment |
|---|---|---|
| Environment variables | None | `OPENAI_*`, `ASSESSMENT_*` |
| Hard-coded third parties | Zoho, Unsplash, Google Fonts, Tailwind CDN | OpenAI via the function |
| Feature flags | Recruitment/consulting visibility | None |

If the products split, assessment secrets must stay with the application deploy. The website must not receive `OPENAI_API_KEY`.

## Routing and deployment dependencies

- `netlify.toml` SPA fallback serves both products.
- The function path `/.netlify/functions/assessment-turn` is same-origin with the current site. `assessment/turnClient.ts` calls that relative URL.
- If the application moved to `app.tegemea.com`, the client would need a new endpoint, CORS or same-origin function hosting, and cookie/storage rules. `sessionStorage` is origin-specific: a note saved on `tegemea.com` would **not** be readable on `app.tegemea.com`.

That last point is a concrete separation risk. The current homepage handoff uses `sessionStorage` and React Router state, never the URL.

## Risks of separating the products

| Risk | Detail |
|---|---|
| Broken assessment entry | Homepage note handoff currently assumes same origin and same SPA. |
| Broken existing links | `/assessment` on `tegemea.com` is already public. A move needs redirects. |
| Lost session | Cross-subdomain navigation drops `sessionStorage`. |
| Duplicated chrome | Navbar/Footer/brand would drift unless a shared package or copied snapshot is chosen deliberately. |
| Double deploys | Two Netlify sites need two sets of domain, env, and rollback procedures. |
| Function CORS | A website on `tegemea.com` calling a function on `app.tegemea.com` is a new trust boundary. |
| SEO | Assessment URLs, canonical tags, and the current `tegemea.co.uk` mismatch would all need a plan. |
| Accidental rule loss | Copying only UI files and leaving `assessment/` behind would drop the intelligence. |
| Shared history | Assessment regression tests currently live beside website files. A split must copy tests with the application. |

## What should remain shared, even after a split

These are recommendations for review:

- Brand tokens, typography, and contact details, so the visitor still recognises one firm.
- The opening question wording, if the website continues to host the entry form.
- Legal entity name and contact routes.
- A documented redirect from old assessment URLs.

Assessment prompts, rules, tests, and the OpenAI function should travel with the application, not with the marketing site.

## Feasibility of two repositories

Proposed names, for review only:

1. `tegemea-website`
2. `tegemea-web-app`

**Feasible, with conditions.** The code is already partitioned: website pages under `components/` except `components/assessment/`, application logic under `assessment/` and `netlify/functions/`. The hard parts are the homepage handoff, shared chrome, same-origin function calls, and `sessionStorage`.

A split is **not** required to continue development. Independent roadmaps can start inside the current repository by treating website and assessment changes as separate workstreams.

### Suggested sequence, if a split is later approved

1. Freeze a verified baseline of the current monorepo.
2. Decide the homepage entry: keep a marketing teaser that links out, or keep a same-origin embed.
3. Decide origins: keep `/assessment` on `tegemea.com`, or move to `app.tegemea.com` with redirects.
4. Copy assessment source, tests, function, and env-var names into the application repository. Copy website source into the website repository. Do not leave tests behind.
5. Replace `sessionStorage` handoff with a method that works across the chosen origins, or keep both products on one origin until that method exists.
6. Deploy the application first to a non-public URL, verify a live turn, then switch public links.
7. Keep `https://tegemea.com/assessment` redirecting until old links and any published materials are updated.

## Proposed domains, for review only

The migration brief asked whether to retain `tegemea.com` for the public website and use `app.tegemea.com` for the web application, with redirects for existing assessment links.

| Proposal | Current fact |
|---|---|
| Keep `tegemea.com` for the website | Already the live website host. |
| Use `app.tegemea.com` for the application | Host does not resolve. No DNS or Netlify site was found for it. |
| Preserve `/assessment` through redirects | Necessary if the path moves. Not implemented. |

Do not change domains, DNS, or redirects until the product owner approves the arrangement and the assessment 503 incident is understood. A domain move would not repair the current function failure.

## Independent maintenance without a split

Until a split is approved, Claude Code can still work independently:

- Website changes: pages, copy, SEO, booking embed, brand. Do not edit `assessment/` unless the task is the handoff.
- Assessment changes: `assessment/`, `netlify/functions/`, assessment UI. Do not restyle the marketing site as part of an intelligence change.
- Shared chrome and `index.html` need an explicit decision, because both products use them.
- Never deploy a website copy change as a vehicle for an unreviewed assessment-rule change, or the reverse.
