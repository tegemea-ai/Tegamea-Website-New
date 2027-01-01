# Tegemea — Regression protection and development history

**Recorded:** 1 January 2027  
**Baseline:** `d2c1d73` on `main`  
**Tests on this date:** 13 files, 99 passed. Mocked model. Not a live OpenAI evaluation.

## History in brief

The repository began as a marketing website in April 2026, gained Zoho booking, then hid testimonials and revised retainer prices in August 2026. Assessment work landed on 14–17 November 2026. No application commit exists after `d2c1d73`. Documentation dated 13 December 2026 exists only in the local working tree.

| Commit | Date | What changed |
|---|---|---|
| `1de9b3b` | 12 April 2026 | Website structure, routing, SEO tags. |
| `6973bcc` | 12 April 2026 | Zoho booking widget on the consultation page. |
| `b71d5f0` | 3 August 2026 | Temporarily hide homepage testimonials. Branch `cursor/hide-homepage-testimonials` still points here. |
| `cd2df97` | 3 August 2026 | Retainer pricing moved to weekly hours and revised rates. |
| `ae736dd` | 13 November 2026 | Homepage and service pages updated. |
| `306852b` | 14 November 2026 | Removed unused client-side Gemini assessment so keys were not injected into the browser. |
| `6e34cc4` | 14 November 2026 | Hid recruitment and consulting; refreshed About. |
| `6579a5e` | 14 November 2026 | Homepage assessment preview; opening note kept for `/assessment`. |
| `23f6d34` | 14 November 2026 | About introduction and principles. |
| `9a0f792` | 14 November 2026 | Homepage assessment framed as about 10–15 minutes. |
| `c180c8d` | 14 November 2026 | Assessment placeholder replaced with a guided local conversation. |
| `3bb5036` | 14 November 2026 | Daily and weekly hours kept distinct; a correction replaces the previous figure. |
| `8e89474` | 14 November 2026 | About page stand photography. |
| `a97f3da` | 14 November 2026 | Scripted assessment replaced with a server-side OpenAI conversation. |
| `2ba45e3` | 15 November 2026 | Confirmed facts remembered so later questions follow what was already said. |
| `3965c51` | 15 November 2026 | Conversation methodology and completion logic. |
| `7da861f` | 16 November 2026 | Stop unsupported interpretations; do not present a partial workload as complete. |
| `60edf71` | 16 November 2026 | Leading role from the work; incomplete weekly range kept separate. |
| `9e9b464` | 16 November 2026 | Keep a stated range and a refusal; follow up only when the answer could change the assessment. |
| `8cfb693` | 16 November 2026 | Use what the visitor already said; one shared opening question. |
| `dc2d3ea` | 17 November 2026 | Recommend from the purpose of the work; keep the responsibilities that led to it. |
| `d2c1d73` | 17 November 2026 | Stop asking follow-up frequency once the work is understood; missing weekly range kept separate from the role. |

## Defects previously identified and resolved

The user asked specifically about incorrect role classification, repetitive questioning, inappropriate executive assistant recommendations, loss of client context, and premature assessment completion. Those defects were addressed in the November 2026 commits. The notes below record the implemented fix and the tests that now protect it. They do not claim the live site currently demonstrates the fix, because turns return 503.

### Incorrect role classification

**What went wrong.** Early conversation logic could treat a named title, a single task, or meeting wording as the role. Project coordination could be read as executive assistance. Thin evidence could drift toward an Executive Assistant.

**What was done.** `dc2d3ea` and `60edf71` made the recommendation follow the purpose of the work. `hypothesisFrom` scores executive, project, and operations purposes. A requested title adds at most a small executive weight. Thin evidence leaves the recommendation empty rather than defaulting to Executive Assistant. Project meetings in defined wordings are excluded from the executive diary score. Recurring operations can be Operations Coordinator without an executive diary. Bookkeeping inside a diary brief stays one Executive Assistant.

**Protecting tests.**

- `assessment/role/hypothesis.test.ts`: media agency → Project Support; executive brief with routine chasing stays Executive Assistant; recurring operations → Operations Coordinator; blends; later evidence replaces an early title; thin evidence does not fall back to Executive Assistant.
- `assessment/role/architecture.test.ts`: architecture-firm EA brief; substantive project management moves off a single EA brief.
- `assessment/liveCorrection.test.ts`: diary plus bookkeeping stays Executive Assistant.

**Remaining gap.** Meeting coordination can still be questioned as executive diary work in some wordings (R23, R27). Process improvement does not affect classification. Multi-person configuration is not representable.

### Inappropriate Executive Assistant recommendations

This is the same family as incorrect classification, with a specific product rule: do not default to Executive Assistant, and do not treat a requested EA title as the answer.

**Protecting tests.** `hypothesis.test.ts` “does not fall back to an Executive Assistant when the evidence is too thin”; media-agency test expects Project Support and retained responsibilities; architecture test expects the leading role to move when the visitor describes project management.

**Remaining gap.** Generic “arrange meetings with clients, track project progress…” can still store Scheduling and open an executive-style extras question.

### Repetitive questioning

**What went wrong.** The assessment re-asked facts already given, asked whether a confirmed diary included arranging, asked follow-up frequency after follow-up was already understood, and could return to a checklist.

**What was done.** `2ba45e3` remembered confirmed facts. `8cfb693` used the opening statement and one shared question. `9e9b464` asked a follow-up only when the answer could still change the assessment. `d2c1d73` stopped frequency, “several clients”, and update-cadence questions once follow-up was understood. `doNotAsk` and `redirectReason` reject some repeats.

**Protecting tests.**

- `assessment/role/stoppingRules.test.ts`
- `assessment/contextIntelligence.test.ts`
- `assessment/conversationIntelligence.test.ts` repetition cases
- `assessment/methodology.test.ts` items D, E, H
- `assessment/conversationCorrections.test.ts`

**Remaining gap.** The “Beyond arranging…” extras question can still repeat after some project-meeting descriptions. Grouping (R27) is not built. Keyword drivers can keep asking after the role is supported.

### Loss of client context

**What went wrong.** Later turns could forget the opening statement, lose daily hours after later exchanges, drop earlier project facts after an autonomy answer, or treat a correction as if the old unit still applied.

**What was done.** The record is sent back each turn. `buildAssessmentInput` keeps the opening visitor message after the transcript window moves on, and includes original wording. Working-time corrections replace the earlier unit. Session version 2 survives a refresh in `sessionStorage`.

**Protecting tests.**

- `conversationIntelligence.test.ts`: daily hours still known after later exchanges; opening wording kept; record preserved across a simulated refresh; week-to-day correction is not reverted.
- `hypothesis.test.ts`: later autonomy answer does not drop earlier project facts; withdrawn inbox and diary change the role.
- `workingTime.test.ts` and `applyTurn.test.ts`: corrections and unit separation.
- `methodology.test.ts` G and H.

**Remaining gap.** Context lives in the browser and in the client-submitted record. There is no server reconstruction. Closing the tab can lose the session. A forged client record is accepted if the shape matches. Live refresh was not re-exercised on 1 January 2027.

### Premature assessment completion

**What went wrong.** The conversation could close before responsibilities were understood, or treat a partial workload figure as a complete assessment. The opposite defect also appeared: the conversation stayed open because a benchmark was missing.

**What was done.** `3965c51` improved completion logic. `7da861f` stopped a partial workload figure being presented as a complete assessment. `d2c1d73` allowed the role to complete while the weekly range remained incomplete. `canFinish` requires responsibilities and an empty driver list. Assessed hours stay empty unless the workload reading is complete.

**Protecting tests.**

- `methodology.test.ts` J: does not complete before principal responsibilities are understood.
- `conversationIntelligence.test.ts`: straightforward completion without a schedule audit.
- `stoppingRules.test.ts`: media-agency role finishes while `assessed` stays empty.
- `assess.test.ts`: a subtotal is not called complete while bookkeeping is unquantified.
- `applyTurn.test.ts`: closes once the essential picture is known.

**Remaining gap.** `canFinish` does not yet use the single material-unknown test from R27. A keyword driver can delay completion. Live completion has not been observed since the 503 incident.

## Other resolved defects worth keeping

| Defect | Fix commit | Tests |
|---|---|---|
| API key risk in a client-side Gemini path | `306852b`, `a97f3da` | `turnHandler.test.ts` asserts the key is not in website source. |
| Daily hours rewritten as weekly, or availability copied into workload | `3bb5036`, later methodology commits | `workingTime.test.ts`, `applyTurn.test.ts` |
| Meeting range collapsed to the last number | `9e9b464` | `conversationCorrections.test.ts` |
| Model invented a weekly total or a price | `a97f3da` and later strips | `applyTurn.test.ts` |
| “Part time” treated as an operations pattern | live correction work | `liveCorrection.test.ts` |
| Unsupported interpretations driving the next question | `7da861f` | Context and conversation tests |

## Test map

| File | Protects |
|---|---|
| `workingTime.test.ts` | Units, corrections, availability separation; also simulator process questions |
| `applyTurn.test.ts` | Record updates, price strip, invented totals, size limits |
| `turnHandler.test.ts` | Mocked 429, daily hours through the handler, key not in client source |
| `assess.test.ts` | Approved benchmarks and incomplete totals |
| `methodology.test.ts` | Acceptance scenarios A–J and accountancy-firm path |
| `conversationIntelligence.test.ts` | Memory, refresh, repetition, completion, clarification |
| `contextIntelligence.test.ts` | Opening, referential replies, diary, follow-up, email counts |
| `conversationCorrections.test.ts` | Ranges, ambiguous yes/no, bold questions |
| `hypothesis.test.ts` | Role families, blends, thin evidence, autonomy retention |
| `architecture.test.ts` | Architecture-firm path and results copy |
| `stoppingRules.test.ts` | Frequency stopping and incomplete range |
| `liveCorrection.test.ts` | Bookkeeping plus part-time |
| `messageFormat.test.ts` | Bold question formatting |

## Coverage gaps

- No live OpenAI evaluation.
- No test of the in-memory rate-limit window or of two function instances.
- No test that a forged client record is rejected. The current code accepts it.
- No test for responsibility grouping.
- No test for multi-person configuration.
- No website tests: routes, booking embed, SEO tags, hidden pages.
- No test that `/services` prices match an approved schedule. No schedule is approved.
- Handler tests do not cover 401, 404, timeout, empty model output, or the current 503 mapping.
- Acceptance scenarios A09 mismatch flag, A11 holiday cover, A13 accurate price answer, A14 storage disclosure, A16 approved tiers, A21 multi-person, and A22 mixed instruction/business text are not met.
- Simulator tests can pass while the live path behaves differently.

Do not delete or weaken the tests named above in order to make a refactor pass. If intended behaviour changes, the Master Product Specification and decision log must change first.
