# Tegemea — Brand and design system

**Recorded:** 1 January 2027  
**Source:** `index.html`, live pages, and current components.  
**Status:** Implemented visual system. There is no separate approved brand manual in this repository.

## Brand

| Item | Implemented value |
|---|---|
| Name | Tegemea |
| Pronunciation, About page | Teh-geh-may-yah |
| Meaning, About page | Swahili: to trust or depend upon |
| Legal line | © 2026 Tegemea Operations Ltd. All Rights Reserved. |
| Header wordmark | Text “Tegemea” / “TEGEMEA”, Playfair Display, bold, uppercase in the footer |
| Image logo | `public/logo.png`: “tegemea VIRTUAL ASSISTANTS” on black. Used as the Open Graph image. Not used as the visible header mark. |
| Contact | London, United Kingdom; `info@tegemea.com`; `+44 (0)203 576 2006` |
| Founder | Abisola Ifasawo, named on the About page |

Current public positioning is executive, project, and operational support for professional service leaders, through remote support or permanent recruitment. Older phrases remain in metadata and unused components, including “Elite UK Virtual Assistant Support” and “flawless execution”.

## Typography

Loaded from Google Fonts in `index.html`:

- Sans: Inter, weights 300, 400, 500, 600. Tailwind `font-sans`.
- Serif: Playfair Display, including italic. Tailwind `font-serif`. Used for headings and the wordmark.

Body copy is typically light weight, navy or charcoal, with generous line height. Eyebrows and nav labels are 9–11px, uppercase, wide tracking, often gold or navy at reduced opacity.

## Colour tokens

Defined in the inline Tailwind config in `index.html`:

| Token | Hex | Typical use |
|---|---|---|
| `brand.navy` | `#0F172A` | Text, primary buttons, footer, dark sections |
| `brand.charcoal` | `#1E293B` | Secondary text, button hover |
| `brand.gold` | `#C5A059` | Accents, eyebrows, rules, some CTAs |
| `brand.sand` | `#F5F2ED` | Warm section backgrounds |
| `brand.stone` | `#71717A` | Muted labels |

Additional implemented colours not in the token list:

| Value | Use |
|---|---|
| `#FDFCFB` | Page background in `index.html`; assessment page background |
| `#FAF9F6` | Homepage “Why” and tools sections |
| `white` | Cards, nav after scroll, assessment chat panel |

Selection highlight: gold at 20% opacity.

## Layout and motion

- Content width commonly `max-w-7xl`, with `px-6 md:px-12`.
- Assessment column: `max-w-3xl`.
- Fixed navbar, transparent at top, white with blur after scroll. Main content has `pt-20`.
- Buttons are rectangular, no large radius. Primary: navy fill, white text. Accent CTA: gold fill, navy text. Text CTAs: gold underline.
- Motion classes in `index.html`: `fade-in`, `fade-up`, `image-reveal`, `ken-burns`, `stagger-in`, `panel-slide`, `tab-crossfade`, `tools-marquee`.
- Homepage photography is often grayscale, with a gold offset border.

## Reusable components

| Component | Role | Used by live routes? |
|---|---|---|
| `Navbar` | Site navigation, mobile menu, consultation CTA | Yes, including assessment |
| `Footer` | Navigation, contact, legal placeholders | Yes, including assessment |
| `HybridHome` | Current homepage | Yes |
| `AssessmentPreview` | Homepage assessment entry | Yes |
| `Services` | Retainer cards | Yes, `/services` |
| `About`, `Blog`, `JoinUs`, `BookConsultation` | Page bodies | Yes |
| `Recruitment`, `Consulting` | Hidden service pages | Routed only when the flag is true |
| Assessment UI: `AssessmentPage`, `Conversation`, `Message`, `MessageInput`, `AssessmentProgress`, `AssessmentSummary` | Application chrome | `/assessment` |
| `Hero`, `Testimonials`, `Trust`, `HowItWorks` | Earlier homepage sections | No |

There is no shared Button, Card, or Section primitive. Pages repeat Tailwind class patterns.

## Assessment visual language

The assessment uses the same navy, gold, sand, and serif headings as the website. Chat bubbles: visitor navy with white text; assistant white with a light border. The principal question is bold. Progress is a gold uppercase stage label, not a percentage bar.

## Design decisions visible in history

- Homepage rebuilt around executive, project, and operational support (`ae736dd`, November 2026).
- Recruitment and consulting hidden until ready (`6e34cc4`).
- About page refined with stand photography and centred principles (`23f6d34`, `8e89474`).
- Testimonials hidden, later replaced on the homepage by labelled placeholders.

These are implementation history. They are not a substitute for an approved brand specification.

## Gaps

- No design-token file outside `index.html`.
- Logo image and header wordmark are different lockups.
- No documented spacing scale, icon set, or accessibility standard.
- Unused components still carry older visual language.
- CDN Tailwind means production styling depends on `cdn.tailwindcss.com`.
