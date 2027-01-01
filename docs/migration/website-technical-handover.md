# Tegemea — Website technical handover

**Recorded:** 1 January 2027  
**Product:** Public website  
**Baseline:** `main` at `d2c1d73`, published at `https://tegemea.com/`  
**Related:** `docs/migration/brand-and-design-system.md`, `docs/migration/website-and-app-separation-analysis.md`

This document describes the marketing website. Assessment behaviour is covered in the assessment inventories. There is no existing website specification in the repository. Website copy in source is implemented content, not automatically an approved commercial offer.

## Live verification on 1 January 2027

| URL | Result |
|---|---|
| `https://tegemea.com/` | 200. Bundle `assets/index-8JGemNPK.js`. Homepage copy matches current source, including placeholder testimonials. |
| `/services`, `/about`, `/contact`, `/assessment`, `/insights`, `/join-us` | 200 HTML shell. Client routing then renders the page. |
| `/recruitment`, `/consulting` | 200 HTML shell. Client route redirects to `/`. |
| `https://www.tegemea.com/` | 301 to `https://tegemea.com/` |
| `https://tegemea.co.uk/` | Parking/lander page, not this site. |
| `/robots.txt`, `/sitemap.xml`, `/favicon.ico` | SPA fallback HTML, not real files. |
| `/logo.png` | 200, `image/png`, 74,999 bytes. |

## Pages, routes, and functionality

Defined in `App.tsx`. Navbar and Footer wrap every route.

| Route | Page | Live? | Function |
|---|---|---|---|
| `/` | `HybridHome` | Yes | Marketing homepage, service pillars, assessment preview, engagement models, process, placeholder testimonials, tool marquee, consultation CTAs. |
| `/services` | `Services` | Yes | Retainer packages and prices from `PACKAGES` in `constants.tsx`. |
| `/about` | `About` | Yes | Firm introduction, name meaning, principles, founder biography. |
| `/insights` | `Blog` | Yes | Article list from `BLOG_POSTS`. |
| `/insights/:slug` | `Blog` | Yes | Article detail. Two of three posts have no full `content` and show a placeholder briefing notice. |
| `/join-us` | `JoinUs` | Yes | Careers page. Apply CTA is `mailto:info@tegemea.com`. |
| `/contact` | `BookConsultation` | Yes | Consultation explanation plus Zoho Bookings embed. |
| `/assessment` | `AssessmentPage` | Yes, UI only | Assessment application. Documented separately. Homepage preview writes the opening note and navigates here. |
| `/recruitment` | `Recruitment` | Hidden | `SHOW_RECRUITMENT_AND_CONSULTING` is `false`. Route redirects to `/`. Component remains in source. |
| `/consulting` | `Consulting` | Hidden | Same flag and redirect. |
| `*` | Homepage | Yes | Unknown paths render home, not a 404. |

Navbar items: Home, Services, About, Insights, Join Us, Book a Consultation. Footer adds Virtual Assistant (`/services`) and repeats contact details. Assessment is not in the main nav; it is reached from the homepage preview or a direct URL.

## Service offerings and commercial positioning

Homepage positioning, from `constants/homepageContent.ts` and live copy:

- UK-based Executive Assistants, Project Support professionals, and Operational Coordinators.
- Flexible remote support or permanent recruitment.
- Audience: professional service leaders.
- Process: discuss needs, agree the brief, meet suitable people, get started.
- “As featured in THE TIMES”, linking to a Times startup/SME legal-IT-IP-EOT-accountancy page.

Services page positioning:

- Retainer engagements, UK-based, structured, not ad-hoc task outsourcing.
- Includes holiday cover, onboarding, communication standards, governance.
- Not suited to one-off, short-term, or unstructured arrangements.

Recruitment and consulting pages exist in source and were hidden by commit `6e34cc4` on 14 November 2026 “until they are ready to publish”. Homepage copy still mentions permanent recruitment.

### Published retainer prices

These figures are on the live `/services` page. They are implemented website content. The assessment specification says the public price schedule is **not** approved as final (`D-O02`). Do not treat the table as an approved assessment price list.

| Package | Allocation shown | Rate shown | Minimum term shown |
|---|---|---|---|
| Core Retainer | 5–10 hours per week | £33 + VAT per hour | 6 months |
| Growth Retainer | 15–20 hours per week | £30 + VAT per hour | 6 months |
| Partnership Retainer | 25+ hours per week | £28 + VAT per hour | 6 months |
| Bespoke Team Support | Custom | Bespoke Pricing | Custom |

The field name `hoursPerMonth` in `types.ts` is stale; the displayed values are weekly hours. Commit `cd2df97` (3 August 2026) changed retainer pricing to weekly hours and revised rates.

The assessment specification §6 contains a different earlier schedule, including a 5-hour tier and a later discussed alternative. Neither assessment column is coded. The live website table and the specification table do not match. That discrepancy needs a product-owner decision. This handover does not choose a schedule.

## Enquiry, booking, and integrations

| Integration | Location | Behaviour |
|---|---|---|
| Zoho Bookings | `components/BookConsultation.tsx` | Loads `https://bookings.nimbuspop.com/assets/embed.js` and embeds `https://abisola-tegemea.zohobookings.eu/portal-embed#/Virtual_Assistant_Consultation_Call`. |
| Email | Footer, contact, Join Us | `mailto:info@tegemea.com` |
| Phone | Footer | `+44 (0)203 576 2006` displayed as text, not a `tel:` link. |
| Times feature | Homepage | External link. |
| Unsplash | Homepage, insights, unused Hero | Remote images. |
| Google Fonts | `index.html` | Inter and Playfair Display. |
| Tailwind CDN | `index.html` | Runtime CSS, including typography plugin. |
| Assessment function | Homepage preview → `/assessment` | Starts the other product. |

There is no first-party contact form, CRM write, analytics snippet, cookie banner, or newsletter capture in source.

Privacy Policy and Terms of Engagement in the footer are `href="#"`. They are not pages.

## SEO, metadata, redirects, domains

From `index.html` and live responses:

| Item | Current state |
|---|---|
| Language | `en-GB` |
| Default title | Tegemea \| Executive, Project & Operational Support |
| Default description | Experienced UK-based Executive Assistants, Project Support professionals and Operational Coordinators — through flexible remote support or permanent recruitment. |
| Canonical | `https://tegemea.co.uk` — **does not match** the live site `https://tegemea.com` |
| Open Graph / Twitter URL | `https://tegemea.co.uk` |
| OG title | Tegemea \| Elite UK Virtual Assistant Support — older positioning than the current homepage title |
| OG image | `/logo.png` |
| Per-route titles | Set in the browser by `useSEO`. Crawlers that do not execute JavaScript see the static `index.html` tags. |
| `robots.txt` / sitemap | Absent. Requests return the SPA HTML. |
| Favicon | No dedicated file. `/favicon.ico` returns the SPA HTML. |
| SPA redirects | `netlify.toml` `/*` → `/index.html` 200. Empty `_redirects`. |
| Domain | Production host is `tegemea.com`. `www` redirects to apex. `app.tegemea.com` does not resolve. |

`metadata.json` is labelled legacy AI Studio metadata and is unused.

## Assets and dependencies

Tracked public assets:

- `public/logo.png` — wordmark “tegemea VIRTUAL ASSISTANTS” on black. Used for social images. The visible site header uses the text wordmark “Tegemea”, not this image.
- `public/images/abisola-ifasawo.png`, `tegemea-stand.jpg`, `tegemea-stand.png`
- Tool logos in `public/logos/`, including Anthropic and Claude files that are present on disk. The homepage marquee currently lists Salesforce, FreeAgent, Xero, Asana, Google, Outlook, HubSpot, Claude, and ChatGPT. Anthropic is not in the `TOOLS` array.

Website runtime dependencies are React, React DOM, and React Router. There is no website test suite.

## Unused or legacy website components

These files exist and are not imported by `App.tsx` or the live homepage:

- `components/Hero.tsx`
- `components/Testimonials.tsx` — still contains the four named quotes from `TESTIMONIALS`
- `components/Trust.tsx`
- `components/HowItWorks.tsx`
- `components/Services.tsx` **is** used by `/services`

`TESTIMONIALS` in `constants.tsx` is unused by the live homepage. Commit `b71d5f0` hid testimonials. The current homepage shows labelled placeholders instead.

## Outstanding website requirements and known defects

These are observed gaps. They are not a newly invented website roadmap.

| Item | Status |
|---|---|
| Canonical and social URLs point at `tegemea.co.uk` | Defect. Live site is `tegemea.com`. `tegemea.co.uk` is a lander. |
| Placeholder testimonials published on the homepage | Known incomplete content. |
| Privacy and terms links are `#` | Incomplete legal pages. |
| Recruitment and consulting hidden | Intentional flag. Publication criteria are not documented. |
| Two insight articles have no body | Incomplete content. |
| No robots, sitemap, or favicon | SEO gap. |
| Catch-all route renders home | SEO and UX gap. |
| Website prices vs assessment specification prices | Unresolved commercial discrepancy. |
| Holiday cover promised on `/services` | Assessment recommendation does not state cover policy (`R14`, `D-O03`). Website and assessment copy are not aligned. |
| Tailwind CDN and remote fonts/images | Production dependency on third-party CDNs. |
| No website automated tests | Coverage gap. |
| Footer phone is not a link | Minor. |
| OG title still says “Elite UK Virtual Assistant Support” | Copy drift from current positioning. |
| `index.tsx` preview basename heuristic | Risk if a real path segment is long or contains a hyphen. Current routes do not. |

No website requirements were found that authorise a redesign, a new CMS, or a domain change.

## Deployment

The website deploys with the assessment because they share one Netlify site. See `docs/migration/technical-handover.md`. A website-only rollback is not currently possible without also rolling back the assessment frontend.
