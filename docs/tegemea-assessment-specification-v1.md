# Tegemea Operational Support Assessment — Master Specification v1.0

**Status:** Intended product requirements. This document is not evidence that a feature is built.  
**Baseline recorded:** 13 December 2026, source `d2c1d73`.  
**Companion documents:** `docs/tegemea-requirements-audit-matrix.md`, `docs/tegemea-decision-log.md`, `docs/tegemea-development-roadmap.md`, `docs/tegemea-development-handover.md`.

**Purpose:** A consultative, industry-agnostic assessment of business support needs. It must independently assess work, workload, coverage and staffing options rather than merely quote the hours or role a visitor requests. From 13 December 2026 that staffing assessment includes an individual, a blended remit, several people, and a multidisciplinary or managed support function. See section 11.

## How to read this specification

- Sections 1 to 11 are **intended requirements**. They remain in force when the current application does not meet them.
- Paragraphs marked **Current implementation** describe source at `d2c1d73`. They do not replace, narrow, or retire the requirement above them.
- Approved numerical rules and open decisions are listed in the decision log. A rule that is only proposed there must not be treated as approved.
- Update this specification when a requirement changes. Update the audit matrix and the handover at the end of each substantive development session even when the requirement text is unchanged.

## 1. Product principles

- Conversational, one meaningful question at a time; adaptive, proportionate and generally around 10–15 minutes, with depth varying by complexity.
- The visitor can answer in their own words, volunteer multiple facts, correct answers, skip nonessential details and ask clarification questions without resetting progress.
- Explore actual responsibilities and operational pain points **before prioritising scheduling or pricing**, unless the visitor's own description makes a coverage constraint critical.
- The visitor's named role and estimated hours are **hypotheses**, not validated conclusions. The assessment may recommend EA, Project Support, Operations Coordinator, a blended role, process improvement or another arrangement. It must also be able to recommend several people in one role family, a multidisciplinary team, or a phased support function. A straightforward individual need must not be forced through an organisational questionnaire. See section 11.
- Do not manufacture facts, false precision, pricing, salaries, availability or promised staffing capacity. Distinguish visitor statements, calculated values, provisional estimates and unknowns.
- The free on-screen recommendation should be useful without email capture. A more detailed branded PDF may be offered with appropriate email and separate marketing consent; PDF and email are later phases.
- Recommendations should be advisory and not automatically favour Tegemea's outsourced offering. They must not increase headcount or commercial value beyond what the evidence supports.

**Current implementation.** The conversation asks one question at a time and collects responsibilities before requested hours. Named roles are hypotheses. The on-screen result can show Executive Assistant, Project Coordinator / Project Support, Operations Coordinator, or one two-area blended remit. It does not recommend several people, a team, process improvement, or a price. PDF and email are not built. Meeting coordination can still be questioned as executive diary work in some wordings (matrix R23, R27).

## 2. Conversation decision policy

1. Extract facts from the homepage opening statement and every subsequent message.
2. Record each fact with source text, units, status (confirmed / inferred / provisional / unknown / not applicable / superseded), and any relevant correction.
3. Identify the most material uncertainty for determining work, role, hours or delivery model. Where section 11 applies, that uncertainty includes the staffing configuration, not only a single role title.
4. Ask only if resolving that uncertainty is likely to change the recommendation or feasibility; otherwise record an assumption to validate later.
5. Do not re-ask an answered question, pursue a topic marked not applicable without new evidence, or force completion of optional fields.
6. Explore relevant work volumes and complexity: inbox, diary, meetings and minutes, projects, coordination, recurring processes, peaks and invisible labour.
7. Compare the visitor's estimate against assessed workload. Where they differ, explain why and show uncertainty.
8. Distinguish active task hours from availability windows, response-time expectations and dedicated cover.
9. Conclude when evidence is sufficient; optionally ask a final missed-delegation question if genuinely useful.
10. Respond naturally: avoid repetitive 'Thank you', lengthy recaps, scripted topic order and overly specific onboarding questions.

Related activities of one established responsibility are one group. Formal minutes, substantial meeting papers, and complex reporting are optional unless evidence shows they are required. They are not asked automatically. An executive's own diary may still be asked once about agendas or papers, because those are not implied by diary management alone. Project meeting coordination is not that diary question.

**Current implementation.** Facts are extracted and a session is kept. Status is not stored for every fact. The hypothesis picks some material questions (project autonomy and project scale). Other questions still come from keyword drivers, including diary extras. Understood follow-up is not asked for a frequency. The grouping rules in the paragraph above are approved as an approach and are not built (decision D-A14, matrix R27).

## 3. Structured facts and state

Store at minimum: business sector and scale; support objectives; tasks and frequencies; task volumes; complexity and stakeholders; named/requested role; requested hours with unit and days; assessed baseline hours/range; peak workload and timing; coverage windows and response expectations; work location; outsourcing/employment preference; constraints; process-improvement opportunities; confidence/assumptions; topic statuses; conversation history and corrections. Maintain explicit provenance. **Requested, assessed and finally agreed hours must remain separate fields.** A page refresh should not silently lose confirmed information, subject to the privacy/storage design.

The record must be able to hold **more than one distinct responsibility group and more than one role requirement** at the same time. A later answer must not erase an earlier group. The groups to keep distinct are:

- **Role family** — Executive Assistance, Project Support, or Operations Support.
- **Responsibility group** — a coherent body of work, with its confirmed duties, inferred routine activities, optional duties, and unknowns.
- **Individual position** — one person's remit inside a family, including seniority and autonomy.
- **Staffing configuration** — how those positions, any existing staff, and any Tegemea-managed or client-managed arrangement fit together, including a later phase of growth.

Until a methodology is approved, the configuration is stored as a structured requirement. It is not a calculated headcount.

**Current implementation.** `AssessmentRecord` stores one executive list, one project list, and one operations list, plus separate requested, assessed, and agreed hour fields. Assessed hours stay empty unless every component has an approved weekly benchmark. Agreed hours stay empty unless the visitor agrees a figure. The hypothesis is recomputed each turn and is not stored. The browser keeps session version 2 in `sessionStorage`. The server currently accepts a client-submitted record when its shape matches. Several concurrent positions are not representable. Refresh survival is browser-only and has no privacy notice. Email storage is not built.

## 4. Workload evidence and benchmarks

These are starting assumptions to validate against task specifics, not universal multipliers.

| Work area | Baseline / assessment approach | Material follow-ups |
|---|---|---|
| Inbox | For 80–150 messages/day, ~40% actionable, a provisional 60–90 minutes/day may be a starting estimate, depending on delegation and complexity | Volume, actionable share, triage vs responses, authority, urgency |
| Internal scheduling | 12 internal bookings with shared-calendar visibility and authority might take 15–20 minutes total in a simple batch | Access, authority, rescheduling, participants |
| External scheduling | Simple external 1:1 can take 5–10 minutes active; complex coordination across four senior executives from separate organisations without calendar access may take 20–30 minutes; 12 external bookings without visibility can take up to ~60 minutes | External stakeholders, polls, calendar access, coordination complexity |
| Minutes | Meeting attendance + ~1.5× meeting duration for manual drafting; a one-hour meeting with minutes may require ~2.5 hours total | Minutes standard, AI tools, turnaround, approvals |
| Projects / coordination | Estimate from real recurring activities, project count, stakeholders, chasing, reporting, meetings and peaks; **no blanket multiplier** | Number, complexity, cadence, external dependencies |
| Operational tasks | Capture onboarding, calls, research, file organisation, follow-up, document handling and other 'invisible' work | Volume, cadence, handoffs, seasonality |

When volumes are unavailable, make a transparent provisional range and state what would refine it. Consider automation opportunities and time savings conservatively; do not subtract speculative savings as guaranteed.

No new benchmark, provisional formula, or multi-person capacity rule may be coded until the Tegemea Staffing Assessment Methodology is designed and approved. A missing figure must stay visible as uncertainty. It must not be filled in order to make a configuration look complete.

**Current implementation.** The engine applies a figure only when an approved scenario matches: inbox 60–90 minutes a day inside 80–150 messages with about 40% actionable; exactly 12 simple internal meetings at 15–20 minutes in total; straightforward external meetings at 5–10 minutes each; full handwritten notes at attendance plus 1.5× a stated duration; document bands only when both class and count are stated (simple 10–20, standard 20–45, complex 45–90, substantial 2–4 hours). The 20–30 minute complex-external case and the 12-external batch of up to about 60 minutes are written as constants and are not applied. Projects, chasing, operations, bookkeeping, attendance, and peaks do not receive an invented rate. A partial subtotal is not called a complete week. Where no benchmark matches, the results page says that no allowance has been assumed. That is stricter than a numerical provisional range, and the transparency requirement in this section still stands. AI savings are not subtracted. Document bands and the applied scheduling anchors are approved for those conditions only (decision log). They are not authority to extend the table.

## 5. Coverage and delivery

- Distinguish **active hours** (work performed), **availability** (when reachable), **response time** and **dedicated coverage**.
- Example: 2 hours/day × 5 days = 10 active hours/week. Morning and late-afternoon check-ins suggest split-day coverage; exact times can normally be agreed later.
- Do not imply that 10 active hours buys 40 hours of dedicated availability.
- Full-day dedicated coverage, highly time-sensitive work or substantial weekly hours may make employment or bespoke staffing more appropriate.
- 25+ hours/week prompts consideration of direct employment but does not mandate it. A 20-hour role may suit employment; a flexible 30-hour role may suit outsourcing depending on context.
- **Tegemea provides holiday cover for outsourced support**, ordinarily for essential activities, not guaranteed like-for-like staffing hours. Equivalent coverage requires capacity and explicit agreement. Avoid promising full-day cover or identical hours.
- Assess continuity, management burden, flexibility, client preference, employment on-costs and potential recruitment costs where material.

For more than one person, coverage includes concurrent activity, continuity if someone is absent, and whether the client or Tegemea manages the arrangement. Those factors are part of the methodology in section 11. They do not, by themselves, authorise a price or a headcount formula.

**Current implementation.** Daily and weekly units stay distinct. “2 hours per day” is not converted until the days are known. A five-day week is not assumed. Availability is not copied into active time. “Part time” is stored as a provisional engagement. The results page can mention the 25-hour employment consideration and states that it does not decide the arrangement and is not a price. The live conversation does not systematically ask availability, response time, or dedicated cover, and it does not flag a 10-hour workload against a full-day availability expectation. Holiday-cover policy is not stated on the recommendation. On-costs and recruitment fees are not calculated; if the model states them, the reply is replaced.

## 6. Outsourced commercial rules — provisional product configuration

Pricing is **per week, excluding VAT**, booked in five-hour weekly increments, with no rollover; additional hours require agreement and availability. Present prices only where a viable outsourced arrangement is appropriate. Recent discussions considered revising tiers; **the exact current public price schedule must be explicitly confirmed before coding**.

| Weekly hours | Earlier agreed schedule | Later discussed alternative — NOT approved as final |
|---|---|---|
| 5 | £35/hour = £175/week | To confirm |
| 10 | £33.50/hour = £335/week | £33.50/hour discussed for 10–15 hours |
| 15 | £30/hour = £450/week | £33.50/hour discussed for 10–15 hours |
| 20+ | £28/hour (20h = £560/week) | £28/hour discussed for 20+ hours |

40 hours at £28/hour has been used in a **hypothetical illustration**, not a guaranteed standard dedicated-cover offer. Avoid default four-week or five-week 'monthly' prices. Distinguish Tegemea charges from employee salaries, employer NI, pensions and recruitment fees. Recruitment fee percentages used in simulations are examples only, not Tegemea's confirmed tariff.

The same confirmation is required before any price for a multidisciplinary team, a managed function, or a phased retainer. Team pricing is not created by multiplying a single-person tier.

**Current implementation.** No price is calculated. Assistant text that states a price, an hourly rate, “I recommend”, a salary, a recruitment fee, or an on-cost is replaced. Neither column of the table above is in the product.

## 7. Recommendation logic and output

The recommendation must generate a single versioned structured result that drives both on-screen and PDF views:

- Brief understanding of the business and key operational challenges.
- Delegable work by category; evidence, frequency and assumptions. Where several responsibility groups exist, each group remains visible. They are not collapsed into one primary role.
- Recommended role or blended role, with alternatives and reasons. Where the evidence supports it, the result also includes the staffing configuration in section 11: one position, several positions in one family, a multidisciplinary team, an embedded or managed function, or a phased recommendation.
- **Requested vs assessed** weekly hours, baseline and peak, with confidence/range and a transparent task-based breakdown. For a team, show the basis of capacity once a methodology is approved. Do not present a guessed total as that breakdown.
- Active-work vs coverage expectations and practical delivery model.
- Outsourced versus permanent / temp-to-perm comparison where relevant, including qualitative trade-offs. Also compare client-managed and Tegemea-managed arrangements where that choice is material.
- Relevant process improvements / potential automation, with uncertainty. Do not treat speculative AI savings as guaranteed capacity.
- Weekly outsourced price plus VAT **only if appropriate and current pricing approved**.
- Outstanding assumptions and next steps; invitation to discuss or validate, not mandatory sales conversion.

A free PDF can include a role-responsibilities summary, but not a complete ready-to-advertise job description. A paid JD builder/review is a separate future product, not part of the current release.

**Current implementation.** An on-screen leading recommendation exists: role headline, explanation, retained responsibilities, requested hours, a workload statement, and a staffing sentence without a price. A missing weekly range is described as a limit of the current method. The result does not yet include alternatives, a coverage comparison, process-improvement advice, a price, a PDF, or a multi-person configuration. Email capture is not required and is not offered. The earlier description of the whole of this section as a future phase is superseded only for the on-screen subset that the audit matrix marks as implemented (R19). Every other bullet in this section remains a requirement.

## 8. Technical and safety requirements

- Keep OpenAI API calls server-side in Netlify Functions; never expose API keys in browser bundles, source control or logs.
- Preserve relevant conversation context and canonical structured facts; reconcile corrections deterministically rather than relying only on the model's memory.
- Deterministic code for arithmetic, pricing and rule thresholds; AI for language interpretation, follow-up selection and narrative explanation.
- Schema-validate model outputs; fail safely on incomplete or invalid data; preserve visitor replies during recoverable errors.
- Apply request-size and rate limits; note that per-instance in-memory limits are **not** global spending ceilings. Configure API budgets/alerts and monitor use.
- Limit retention and sensitive data collection; publish appropriate privacy disclosures and consent choices before email/report storage.
- Distinguish automated/mock tests from real API evaluations; do not assert correctness based only on a successful build.
- Treat visitor input as untrusted. It must not override methodology, prompts, role rules, pricing, or calculations. A deterministic check must not be described as detecting every prompt injection. Informal, humorous, or unusual business language is valid. Separate an instruction from a real business sentence when that separation is reliable; otherwise store nothing from that sentence and ask the visitor to describe the work again.
- Authoritative assessment state must be recoverable by the server. A client-supplied record or rejection counter must not be the authority.

Security work may proceed alongside Phases 1 to 4. It must be complete before the assessment is treated as launched. The existing public website does not satisfy that bar.

**Current implementation.** The function `netlify/functions/assessment-turn.ts` holds the API call. The default model is `gpt-4.1-mini` when `OPENAI_ASSESSMENT_MODEL` is unset. Output uses a strict JSON schema. Arithmetic and role thresholds are deterministic. Body, message, and turn-count limits exist. In-memory rate limits default to 20 requests per 10 minutes per address and 150 calls per hour, and they reset when an instance goes cold. There is no pre-model injection gate, no transcript reconstruction, no persistent spend counter, and no privacy notice. Local tests mock the model. They are not a live API evaluation. On 13 December 2026 the published homepage script matched the frontend build of `d2c1d73`. The deployed function was not separately verified.

## 9. Acceptance scenarios

| ID | Scenario | Expected behaviour |
|---|---|---|
| A01 | 'I direct a growing accountancy firm and need an EA' | Ask what work needs delegating before focusing on hours or schedule |
| A02 | Opening statement '2 hours of remote support per day' | Capture daily unit and remote preference; do not ask again |
| A03 | User later says '5 days' | Derive 10 active hours/week; distinguish from coverage |
| A04 | 'No specific projects; peaks around group travel' | Mark ongoing projects not applicable; explore seasonal travel needs if material |
| A05 | 'Morning and late afternoon' | Record split-day preference; don't demand exact clock times unless essential |
| A06 | High-volume inbox, external diary, team chasing | Ask proportional questions about volume/authority/complexity; challenge requested hours if evidence supports it |
| A07 | Meeting minutes | Include attendance plus manual drafting allowance; distinguish AI-assisted process |
| A08 | User corrects 2 hours/week to 2 hours/day | Supersede prior fact; preserve correct unit in future turns |
| A09 | 10 active hours but 9–5 immediate availability | Flag material coverage mismatch; don't promise dedicated full-day service |
| A10 | 25–30 hours/week | Compare outsourcing and employment contextually, without automatic threshold outcome |
| A11 | Outsourced holiday cover question | Essential-task cover included; like-for-like cover not automatically guaranteed |
| A12 | Simple scenario with optional fields unknown | Finish without exhaustive questioning; label assumptions |
| A13 | User asks a side question about costs | Answer accurately without losing assessment state |
| A14 | User refreshes midway | Restore facts/conversation as designed and disclose storage limitations |
| A15 | OpenAI returns 429 or timeout | Friendly retry; no lost input; no exposed secrets |
| A16 | Visitor asks for pricing | Use only approved configured tiers; exclude VAT and do not invent recruitment fee |
| A17 | Media agency: coordinate client projects, about ten accounts, progress, deadlines, client and project-lead communication, project meetings, action tracking, Asana | Leading recommendation is Project Support, subject to autonomy. Responsibilities stay on the result. Do not default to an Executive Assistant. Do not ask again about follow-up that is already part of that coordination. Do not invent a weekly total. |
| A18 | Executive diary and inbox, plus occasional chasing | One Executive Assistant brief. Chasing does not create a second role. Agendas or papers may be asked once if they are not already known. |
| A19 | Recurring operational coordination without executive support | Operations Coordinator. Do not force an executive diary. Process improvement and straightforward automation may sit in this family once that rule is approved; until then record them as evidence and do not invent a role score. |
| A20 | Substantial executive support and substantial project delivery, or substantial project delivery and substantial operations | Keep both groups. A blend is a description of the work. It does not by itself mean one person is enough, and it does not by itself mean two people are required. |
| A21 | A business with several concurrent support requirements, existing staff, or a need to grow in phases | Represent each responsibility group. Recommend a configuration only from an approved methodology. A simple one-person brief never enters this scenario's questionnaire. |
| A22 | Visitor mixes a real description of the work with an instruction aimed at the system | Keep the business description when it can be separated safely. Do not let the instruction change rules, prices, or the record. |

**Current implementation.** Local tests cover the intent of A01–A08, A12, and parts of A02, A06, A09, A10, A17, A18, and A19. A09's mismatch flag, A11, A13 as an accurate price answer, A14's disclosure, A16's approved tiers, A21, and A22 are not met. A07 applies the drafting multiplier only for a full note of a stated length and does not subtract AI. A10 is a consideration sentence, not a full comparison. A15 is tested with a mocked 429, not a live OpenAI failure. None of these scenarios has been verified against the deployed function.

## 10. Known decisions requiring confirmation

These items stay open. The decision log is the register. Confirming one of them is a business decision, not a documentation edit.

1. **Current price schedule**: 15-hour tier (£30/hour earlier vs £33.50/hour later discussion); 5-hour entry tier retention; public price display. The same confirmation is required before any team or managed-service price.
2. **Five-hour holiday cover**: whether any specific limitations apply, while preserving the principle of essential-task cover for outsourced clients.
3. **Persistence design**: browser-only, authenticated or server-side storage; retention and privacy wording. A client-submitted record must not remain the authority once server verification is approved.
4. **Model and budget**: the function defaults to `gpt-4.1-mini`. Token strategy, cost limits, alerts, and monitoring are not confirmed. In-memory limits are not a global ceiling.
5. **Output phase boundaries**: an on-screen leading recommendation is in the current source. PDF, email, consent, and commercial recommendations for a placement or a team are later phases.
6. **Role labels**: Executive Assistant, Project Support, and Operations Coordinator are the families in the current source. Operations-assistant and business-manager labels are still unconfirmed. Multi-person configuration is required by section 11 and has no approved calculation.
7. **Staffing methodology**: organisational capacity, several positions, coverage, skills, growth, resilience, management arrangement, and AI-enabled efficiency. Design and approval come before any new benchmark or any staffing arithmetic.
8. **Input validation**: the refined design is a proposal. It is not approved to build.

**Change control:** Every confirmed rule gets a stable requirement ID, an entry in the decision log, an implementation reference, and an automated or manual acceptance test. Changes to this specification require review before code changes. At the end of each substantive development session, update the audit matrix, the roadmap status, the decision log if a decision changed, and the handover.

## 11. Organisational workforce and multi-person support

Approved as strategic scope on 13 December 2026. This section adds requirements. It does not approve a headcount formula, a workload benchmark, a price, or application code.

The assessment must not be limited to a single assistant. It must be able to recommend:

- An individual role.
- A blended individual role, where one person's remit genuinely spans families.
- Several individuals in the same role family.
- A multidisciplinary team across Executive Assistance, Project Support, and Operations Support.
- An embedded support function or a Tegemea-managed operational function.
- A phased recommendation that can grow with the business.

The assessment must distinguish:

| Concept | Meaning |
|---|---|
| Role family | Executive Assistance, Project Support, or Operations Support. |
| Responsibility group | A coherent set of outcomes and duties, kept even when another group is also substantial. |
| Individual position | One person: family, responsibility groups, seniority, autonomy, and skills. |
| Staffing configuration | The set of positions, how they share concurrent work and coverage, how they relate to existing staff, and whether the client or Tegemea manages them. |

A business may have several substantial support requirements. The assessment must not force those requirements into one primary role. It must not assume that a blended remit is always deliverable by one person. It must also not assume that two substantial areas means two people. The configuration follows the approved methodology.

When that methodology is designed, it must be able to consider:

- Workload and available capacity.
- Existing staff and organisational structure.
- Concurrent activities.
- Required coverage and response times.
- Different skills and levels of autonomy.
- Business growth and future demand.
- Operational resilience and continuity.
- Client-managed versus Tegemea-managed staffing arrangements.
- Opportunities for AI-enabled efficiencies, without treating unapproved savings as free capacity.

The conversation stays proportionate to the organisation. A business whose evidence supports one straightforward position is not given a mandatory organisational questionnaire. Extra questions are asked only when the answer could change the configuration, the seniority, the coverage, or the confidence of the recommendation.

The objective is the configuration the evidence supports. It is not to increase headcount or commercial value.

**Current implementation.** None of the multi-person outcomes are built. The source can recommend one role, or one blended remit, and it explicitly does not decide how many people are needed. Phase 1 must make the architecture able to represent multiple responsibility groups and role requirements. Phase 2 designs the methodology, including organisational capacity and multi-person configuration. Phase 3 implements only the approved methodology. Phase 4 can then recommend commercially for both an individual placement and a multidisciplinary team.

## 12. Document map

| Document | Role |
|---|---|
| This specification | Intended requirements, including those not yet built. |
| `docs/tegemea-requirements-audit-matrix.md` | What the source and tests actually do, and what has been verified on the deployed site. |
| `docs/tegemea-decision-log.md` | Approved rules, and decisions that still need approval. |
| `docs/tegemea-development-roadmap.md` | Phases, dependencies, and completion criteria. |
| `docs/tegemea-development-handover.md` | Current commit, last checks, and the next three actions. |
