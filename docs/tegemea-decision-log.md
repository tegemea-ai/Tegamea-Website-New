# Tegemea — Decision Log

**Recorded:** 13 December 2026  
**Baseline:** `d2c1d73`  
**Rule:** A proposal, a constant in source, or a row in the specification is not an approval. Only items in “Approved” are approved. Items in “Outstanding” must be decided before the related code is written.

Update this log when a decision is made or deliberately deferred. Do not move an outstanding item to Approved during a documentation edit unless the product owner has approved it in the instruction.

## Approved

### Conversation and evidence

| ID | Decision | Where it lives |
|---|---|---|
| D-A01 | Responsibilities are explored before hours or a schedule, unless the visitor has already stated a coverage constraint that must be kept. | `essentialGaps` in `assessment/coverage.ts` |
| D-A02 | Requested hours, assessed hours, and agreed hours are separate. Agreed hours are recorded only when the visitor agrees a figure. A quantified subtotal is not a complete assessed workload while material work sits outside it. | `AssessmentRecord.workload` in `assessment/types.ts`; `assessWorkload` |
| D-A03 | Daily and weekly units stay as stated. “2 hours per day” is not converted until the number of days is known. A five-day week is not assumed. A weekly figure is not multiplied by a day count. Availability is not copied into active time. | `assessment/workingTime.ts` |
| D-A04 | A correction replaces the earlier value. Word numbers from one to twelve are read. The model must not overwrite an explicit fact unless the visitor’s text supports the correction. | `workingTime.ts`, `applyModelTurn` |
| D-A05 | “Part time”, with no hours, is a provisional staffing note. The next question is whether the assistant should work part time. It is not a weekly total and it is not an operations pattern. | `liveCorrection` behaviour in `applyTurn.ts` / question policy |

### Workload benchmarks

These apply only when the stated conditions match. They are not rates to extend.

| ID | Decision | Condition |
|---|---|---|
| D-A06 | Inbox: 60–90 minutes a day. | 80–150 messages a day, and about 40% actionable or ordinary triage. Not a per-message rate. A count outside that band, or a range that is not wholly inside it, gets no figure. “More than triage” or most messages needing a reply stays provisional and out of the weekly subtotal. 30 emails a day is not described as light. |
| D-A06a | Internal scheduling: 15–20 minutes in total. | Exactly 12 meetings, internal, not external, not complex. |
| D-A06b | Simple external scheduling: 5–10 minutes each. | Straightforward, one-to-one, or simple, and external. A range uses the low end at 5 minutes and the high end at 10. |
| D-A06c | Minutes: attendance plus 1.5× the meeting length. | A full note for a stated duration, drafted by hand. Actions-only notes have no rate. |
| D-A06d | Documents, only when both class and count are in the visitor’s text: simple 10–20, standard 20–45, complex 45–90, substantial 2–4 hours (120–240 minutes). Revisions and approvals sit inside the band. | If the timeframe is not weekly, the figure is not added to the weekly subtotal. |
| D-A07 | Do not subtract AI savings. Do not double-count diary management and client meetings. Do not use a blanket multiplier for projects, chasing, or coordination. Peaks stay beside the baseline and are variable. | `assess.ts` |
| D-A08 | Do not invent a minute rate for chasing, projects, onboarding, operations, bookkeeping, attendance, or document sending. Where no approved benchmark matches, the result says that no hours have been assumed. The missing range is a limit of the method, not a failure by the visitor. | Results copy in `assessment/role/recommend.ts` |
| D-A09 | A described peak is kept. It is not converted into a standing weekly total. | `peakComponent` |

`COMPLEX_EXTERNAL_MINUTES` (20–30 minutes) and `EXTERNAL_BATCH_MINUTES` (12 external bookings, up to about 60 minutes) exist in `assessment/workload/benchmarks.ts`. They are **not** approved for automatic application. `assess.ts` does not apply them.

The specification §4 sentence that asks for a transparent provisional range when volume is unknown remains a transparency requirement. D-A08 is the approved constraint on numbers: the product must show the gap and must not fill it with an unapproved figure.

### Role and recommendation

| ID | Decision | Notes |
|---|---|---|
| D-A10 | Recommend from the purpose of the work. Executive assistance, project support, and operations coordination are scored fairly. A requested job title is a hypothesis and adds at most a small executive weight. Thin evidence does not default to an Executive Assistant. Routine project coordination can be Project Support without “plan and run”. Recurring operational delivery can be Operations Coordinator without an executive diary. Bookkeeping or invoicing inside a diary brief stays one Executive Assistant and is unquantified. Invoicing is not generic operational coordination. | `hypothesisFrom`, `recommendRole` |
| D-A11 | A blend of two substantial purposes is one remit on the current result. The result must not decide how many people are needed, and it must not say that a second employee is required. Staffing configuration waits for a later methodology. | Qualified by D-A19: do not treat “one remit” as a finding that one person is always enough. The current sentence already refuses to decide. |
| D-A12 | At 25 hours a week, direct employment is worth considering beside outsourcing. The consideration does not choose the arrangement and is not a price. A lower weekly figure can still suit employment, and a higher flexible figure can still suit outsourcing. Recommendations stay advisory and must not automatically favour Tegemea’s outsourced offer. | `staffingConsiderations` |
| D-A13 | Once follow-up is part of an understood brief, do not ask its frequency, do not ask whether it spans several clients if that spread is already known, and do not ask how often updates are sent. The role can be recommended while the weekly range is incomplete. One question for the visitor’s own hour estimate may still be asked. That estimate is not assessed hours. | `followUpInherent`, `asksRoutineFrequency` |
| D-A14 | Responsibility grouping approach, approved before implementation, including this refinement: optional duties (formal minutes, substantial meeting papers, complex reporting) do not automatically trigger a question. They may be explored only when specific evidence shows the answer could change workload, role, seniority, or staffing. Related activities of an established responsibility are not re-asked. Original evidence is kept. The same activity is not calculated twice. An executive’s own diary may still be asked once about agendas or papers. | Approved as an approach on 17 November 2026 after the audit of question paths. **Not implemented.** This documentation instruction does not authorise the code. |
| D-A15 | If a project-led brief may include directing delivery or managing project staff, ask one autonomy question. Do not upgrade seniority without that evidence. The answer must not erase earlier responsibilities. The question does not add a person. | `project-autonomy` |
| D-A16 | OpenAI calls stay in the Netlify function. The key is `OPENAI_API_KEY` and must not appear in the browser bundle. The default model string in source is `gpt-4.1-mini` when `OPENAI_ASSESSMENT_MODEL` is unset. Output is strict JSON. Model-asserted numbers must appear in the visitor’s text. Assistant prices and “I recommend” are replaced. | A budget and alerting decision is still D-O05. The default model is not a permanent commercial approval. |
| D-A17 | The shared opening question is “Tell me a little about your business and what you'd like help with.” The consultancy example is not stored and is not a required format. “Yes to all of that” applies only to examples in the immediately previous assistant question. A bare “yes” does not confirm a list. | `assessment/conversation.ts`, `assessment/contextReply.ts` |
| D-A18 | The on-screen result is a leading recommendation: role, why, retained responsibilities, requested hours, and staffing without a price. Empty “not confirmed” rows are omitted. | `clientResult` |

### Strategic scope — 13 December 2026

| ID | Decision | Notes |
|---|---|---|
| D-A19 | The assessment must support an individual role, a blended individual role, several people in one role family, a multidisciplinary team across Executive Assistance, Project Support, and Operations Support, an embedded or Tegemea-managed function, and phased staffing for growth. The record must distinguish a role family, a responsibility group, an individual position, and a staffing configuration. Several substantial requirements must not be forced into one primary role. A blend must not be assumed to be one person, and two substantial areas must not be assumed to be two people. The conversation stays proportionate: a straightforward individual brief does not get a mandatory organisational questionnaire. The aim is the configuration the evidence supports, not a larger headcount or a higher fee. | **Scope only.** No headcount formula, benchmark, price, or application code is approved by this decision. Phase 1 represents the groups. Phase 2 designs the method. Phase 3 implements the approved method. Phase 4 covers commercial recommendations for a placement and for a team. |

## Outstanding — approval required before the related work is built

| ID | Decision needed | Why it blocks |
|---|---|---|
| D-O01 | Input validation and state authority. The refined proposal (17 November 2026) is: read the visitor turn before the model call; keep ordinary business sentences, including informal language; drop only a sentence that is clearly a system instruction; if the instruction cannot be separated from the only business claim, store nothing and ask again; do not count confusion as misuse; derive any rejection count by re-reading the transcript, not from a client field; reconstruct the record from the transcript through the existing parsers; do not claim the gate detects every injection. | Not approved to build. A database, Netlify Blobs, or HMAC-signed state was discussed and is not chosen. |
| D-O02 | Public price schedule. Spec §6 has an earlier column and a later discussed column. Neither is approved as final. Also decide whether a 5-hour tier remains, how 15 hours is priced, and how a team or managed service would be priced. Team price is not a multiple of a single tier unless that rule is explicitly approved. | Phase 4. No price code until then. |
| D-O03 | Holiday cover. Essential-task cover for outsourced support is the principle. Like-for-like hours are not automatic. Any extra limitation on five-hour cover is unconfirmed. | The recommendation must not state the policy until this is confirmed (matrix R14). |
| D-O04 | Persistence, retention, and privacy. Browser session is the current behaviour. Server storage, email, and PDF need a privacy notice and separate marketing consent. | Phase 4 and any move off `sessionStorage`. |
| D-O05 | Model budget, alerts, and a spend limit that survives a cold start. Current defaults are implementation facts: 20 requests per 10 minutes per address, 150 calls per hour, 20-second timeout, 700 output tokens, in memory only. | Phase 5. A persistent store needs its own approval and is not granted here. |
| D-O06 | Any workload benchmark beyond D-A06 to D-A09. This includes applying the unused complex-external 20–30 minute constant and the 12-external batch constant, and any provisional numerical range for projects, operations, bookkeeping, or attendance. | Blocked until the Phase 2 methodology is approved, even if the constant already sits in the file. |
| D-O07 | The Tegemea Staffing Assessment Methodology: capacity, existing staff, concurrent work, coverage, skills, autonomy, growth, resilience, client-managed versus Tegemea-managed, and when to recommend one person, several people, or a team. | Phase 2. Phase 3 cannot start without it. D-A19 does not approve the formula. |
| D-O08 | Whether process improvement and straightforward automation add an Operations Coordination score, and how AI capability is assessed. Evidence may be recorded before this decision. A role must not be awarded from automation wording until the rule is approved. Speculative AI savings stay unsubtracted (D-A07). | Third Phase 1 priority may design the questions. It must not invent the scoring rule in code. |
| D-O09 | Extra role labels: operations assistant, business manager, or others. The families in code are Executive Assistant, Project Support, Operations Coordinator, and a blended arrangement. | Do not add labels in copy or code until confirmed. |
| D-O10 | Deployed function acceptance. The product owner has accepted `d2c1d73` as the development baseline, subject to separate verification that the Netlify function serving tegemea.com is that release. | The frontend bundle matched on 13 December 2026. The function did not. Production behaviour of a turn is not signed off. |

## Explicitly not approved

- Inventing weekly hours so that a recommendation looks complete.
- Using the simulator question order (`nextQuestionId`) as the live conversation.
- Treating the specification’s price table, recruitment-fee examples, or the 40-hour illustration as a public offer.
- A mandatory organisational questionnaire for every visitor.
- Coding a headcount because two purpose scores are both above the current threshold of 3.
- Describing in-memory rate limits as a global spending cap.
- Describing local tests or a green build as a live check of the deployed function.

## Superseded wording

| Earlier wording | Current standing |
|---|---|
| “The recommendation engine is entirely a future phase.” | An on-screen leading recommendation is in `d2c1d73` (D-A18). PDF, price, full comparison, and multi-person configuration remain unbuilt requirements. |
| “A blended remit is one person.” | Never approved. D-A11 says the current result does not decide the number of people. D-A19 says a later methodology must be able to recommend more than one person and must not assume that one is always enough. |
| “Process improvement is already an Operations Coordinator outcome.” | Not approved. D-O08. |
