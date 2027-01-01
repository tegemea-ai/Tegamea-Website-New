# Tegemea — Implemented assessment rules inventory

**Recorded:** 1 January 2027  
**Baseline:** `d2c1d73`  
**Companion audit:** `docs/tegemea-requirements-audit-matrix.md` (working tree, 13 December 2026)  
**Approved rules:** `docs/tegemea-decision-log.md`

This inventory records implemented behaviour. Implementation is not approval. Where the specification asks for more than the code does, the specification requirement still stands.

Status key: **Full** means the approved current rule is in source and covered by local tests. **Partial** means some of the intended behaviour exists. **Not implemented** means the requirement stands and the code does not do it. Live production behaviour of a turn could not be verified on 1 January 2027 because the function returned 503.

The live question path is `essentialGaps`, `openWorkDrivers`, and `composeAssistantReply`. `nextQuestionId` in `assessment/coverage.ts` is the simulator order.

## 1. Business context interpretation

| Rule | Location | Tests | Status | Limitations |
|---|---|---|---|---|
| Shared opening question; example is not stored | `assessment/conversation.ts`, `AssessmentPreview.tsx` | `contextIntelligence.test.ts` | Full for the approved wording (D-A17) | Homepage note is browser storage, not a server session. |
| Sector, size, and business narrative detection | `applyTurn.ts` `SECTORS`, `sizeFromText`; `coverage.ts` `hasBusinessNarrative` | `conversationIntelligence.test.ts`, `methodology.test.ts` | Partial | Sector list is a short keyword set. Size only reads “N people/staff/employees/fee-earners”. |
| If the first message already names business, role, or work, do not ask the opening again | `questionPolicy.ts`, `instructions.ts` | `contextIntelligence.test.ts` | Full for covered cases | Relies on keyword narrative detection. |
| Requested role is a hypothesis | `applyTurn.ts` `applyRequestedRole`; `hypothesis.ts` | `hypothesis.test.ts`, `methodology.test.ts` | Full for current families | Extra labels such as business manager are unconfirmed (D-O09). |
| “Yes to all of that” applies only to the immediately previous examples | `contextReply.ts` | `contextIntelligence.test.ts` | Full for the implemented phrases | A bare “yes” does not confirm a list. Ambiguous replies ask which examples were meant. |

## 2. Evidence extraction and retention

| Rule | Location | Tests | Status | Limitations |
|---|---|---|---|---|
| Every visitor message is stored as a statement | `applyTurn.ts` | Conversation tests | Full as implemented | Statements are marked explicit/high even before interpretation. There is no pre-model gate. |
| Keyword labels for executive, project, operations, systems | `applyTurn.ts` `EXECUTIVE`, `PROJECT`, `OPERATIONS`, `SYSTEMS` | `applyTurn.test.ts`, hypothesis tests | Partial | Labels are coarse. “Arrange meetings” can still become Scheduling. |
| Model labels accepted only if they match allowed names and the visitor text | `applyTurn.ts` `modelLabels`, `mentioned` | `applyTurn.test.ts` | Partial | Short questions from the visitor do not take model labels. |
| Workload evidence notes: email counts, meetings, invoices, documents, peaks | `applyTurn.ts` `evidenceFromText` | `assess.test.ts`, conversation tests | Partial | Ranges are kept as ranges (`counts.ts`). |
| Original wording retained for the model | `questionPolicy.ts` `rememberedWording`; `instructions.ts` `buildAssessmentInput` | `conversationIntelligence.test.ts` | Full for the last 20 statements plus opening message | Transcript window is 12 recent messages, plus the first visitor message. |
| Provenance and full status vocabulary | `types.ts` `Fact` | Indirect | Partial (R28) | Not every fact has confirmed/inferred/optional/unknown standing. |
| Responsibility grouping | — | None for grouping | Not implemented (R27, D-A14) | Approved approach, not built. |

## 3. Adaptive question selection

| Rule | Location | Tests | Status | Limitations |
|---|---|---|---|---|
| Responsibilities before hours | `coverage.ts` `essentialGaps` | `methodology.test.ts` A | Full (D-A01) | Simulator order still asks hours earlier. Live site does not use it. |
| One material follow-up from keyword drivers and hypothesis questions | `questionPolicy.ts` `openWorkDrivers` | Context, methodology, stopping-rule tests | Partial (R06, R27) | Drivers are keyword rules. The hypothesis does not yet return the only permitted question. |
| Do not re-ask known hours, closed projects, skipped software, confirmed diary arranging | `questionPolicy.ts` `redirectReason`, `doNotAsk` | `conversationIntelligence.test.ts`, `contextIntelligence.test.ts` | Partial (R05) | “Besides arranging…” is not always treated as the same topic as “Beyond arranging…”. |
| Understood follow-up is not asked for frequency, spread, or update cadence | `hypothesis.ts` `followUpInherent`; `asksRoutineFrequency` | `stoppingRules.test.ts` | Full (D-A13, R26) | A bare chase whose spread is unknown can still get a shape question. |
| Project autonomy and project scale questions | `hypothesis.ts` `materialQuestions` | `hypothesis.test.ts` | Partial (R33, D-A15) | Autonomy is project-purpose only. |
| Model question kept only if it addresses the open driver and is not blocked | `composeAssistantReply` | Conversation tests | Partial | Competing with deterministic fallbacks. See the AI instructions inventory. |
| Availability and clock times not required on the live path | `essentialGaps` | `methodology.test.ts` F | Partial (R09) | Coverage mismatch is not flagged on the result. |

Known remaining repeat: some project-meeting wording can still open “Beyond arranging those meetings…” (R23, R27). Existing tests still expect that question after a real executive diary whose agendas are unknown. Those expectations must remain for that diary case.

## 4. Responsibility classification and grouping

| Rule | Location | Tests | Status | Limitations |
|---|---|---|---|---|
| Three stored lists: executive, project, operations | `types.ts` `AssessmentRecord` | Hypothesis tests | Partial | Cannot hold several concurrent groups or positions (R32). |
| Project meetings excluded from executive diary scoring in defined wordings | `hypothesis.ts` `projectMeetings` | `hypothesis.test.ts` | Partial (R23) | Other meeting wording can still score or question as diary work. |
| Action tracking does not by itself select Project Support | `hypothesis.ts` | `contextIntelligence.test.ts`, `stoppingRules.test.ts` | Full for a bare mention (R24) | Purpose plus scale can still contribute. |
| Invoicing and bookkeeping are specialist work, not generic operations | `hypothesis.ts`, `recommend.ts`, instructions | `liveCorrection.test.ts` | Full for current copy (D-A10) | No hour rate. |
| Diary management implies arranging unless narrowed | `applyTurn.ts` `noteDiaryIncludesArranging` | `contextIntelligence.test.ts` | Full for covered cases | — |
| Grouping into confirmed / inferred / optional / unknown | — | None | Not implemented | First Phase 1 priority in the 13 December roadmap. |

## 5. Role classification and blended role reasoning

| Rule | Location | Tests | Status | Limitations |
|---|---|---|---|---|
| Purpose scores; threshold 3; requested EA adds at most 1 | `hypothesis.ts` | `hypothesis.test.ts` | Full for current families (D-A10, R12, R21) | Scores are weighted phrases, not a stored purpose statement. |
| Thin evidence does not default to Executive Assistant | `recommend.ts` `chooseRole` | `hypothesis.test.ts` | Full | Finance-only thin evidence can still become Operations Coordinator. |
| Media-agency project brief → Project Support | `hypothesis.ts`, `recommend.ts` | `hypothesis.test.ts` A17 | Full in local tests | Live function not verified. |
| Recurring operations → Operations Coordinator | same | `hypothesis.test.ts` A19 | Full in local tests | Process improvement does not score (R25, D-O08). |
| Two substantial purposes → one blended remit, no headcount | `hypothesis.ts`, `recommend.ts` | `hypothesis.test.ts` | Full for the earlier rule (D-A11, R22) | Cannot represent several people or a team (R31, D-A19). |
| Directing delivery can change the headline to project management support | `recommend.ts` | `architecture.test.ts` | Partial | Role field stays Project Support. |
| Later evidence can replace an early title | `hypothesis.ts` | `hypothesis.test.ts` | Full for covered cases | — |

## 6. Seniority and autonomy

| Rule | Location | Tests | Status | Limitations |
|---|---|---|---|---|
| Ask one autonomy question on a project-led brief that is not routine | `hypothesis.ts`, `questionPolicy.ts` | `hypothesis.test.ts` | Partial (D-A15) | Does not add a person. Answer must not erase earlier responsibilities; that case is tested. |
| Operations ownership, process improvement, AI capability | Stored only if mentioned | None for role outcome | Not implemented as assessment (R33) | D-O08: do not award a role from automation wording until approved. |

## 7. Conversation memory and context handling

| Rule | Location | Tests | Status | Limitations |
|---|---|---|---|---|
| Session version 2 in `sessionStorage` | `storage.ts`, `AssessmentPage.tsx` | `conversationIntelligence.test.ts` | Full for browser refresh (R17) | Tab close can drop the session. No privacy notice. |
| Opening note from homepage | `openingNote.ts`, `AssessmentPage.tsx` | Context tests | Full for same-origin handoff | Not a server session. |
| Model briefing includes record summary, original wording, do-not-ask lines, open gaps, recent transcript, latest reply | `instructions.ts` `buildAssessmentInput` | `conversationIntelligence.test.ts` | Full as implemented | Client sends the record back; server does not reconstruct it. |
| Corrections replace working time | `workingTime.ts`, `applyTurn.ts` | `workingTime.test.ts`, A08 tests | Full for hours (D-A04) | Other contradictions are not generally reconciled. |
| Inbox or diary withdrawal | `applyTurn.ts`, `hypothesis.ts` | `hypothesis.test.ts` | Partial | Specific withdrawal wording only. |
| History window | `HISTORY_MESSAGES = 12` | Opening wording kept after the window moves | Full as implemented | Older assistant turns can drop out of the model window. |

## 8. Assessment completion criteria

| Rule | Location | Tests | Status | Limitations |
|---|---|---|---|---|
| Finish when responsibilities exist and open drivers are empty | `canFinish`, `applyModelTurn` | `conversationIntelligence.test.ts`, `stoppingRules.test.ts` | Partial (R18) | A keyword driver can keep the conversation open after the role is supported. |
| Missing benchmark does not by itself keep the role conversation open | `stoppingRules.test.ts`, instructions | `stoppingRules.test.ts` | Full for frequency/range handoff (D-A13) | — |
| Close question: anything else to delegate | `CLOSE_QUESTION` | Conversation tests | Full as implemented | — |
| Completion also needs no fresh work evidence, unless the visitor is done | `applyModelTurn` | Methodology J | Full as implemented | Premature completion was a historical defect; see the regression history. |

## 9. Workload calculations and approved benchmarks

Approved application conditions are in the decision log D-A06 to D-A09. Implementation: `assessment/workload/assess.ts`, `benchmarks.ts`.

| Anchor | Applied when | Tests | Status |
|---|---|---|---|
| Inbox 60–90 minutes/day | 80–150 messages/day and about 40% actionable or ordinary triage | `assess.test.ts` | Full for those conditions |
| Internal scheduling 15–20 minutes total | Exactly 12 internal, not external, not complex | `assess.test.ts` | Full for those conditions |
| Simple external scheduling 5–10 minutes each | Straightforward/one-to-one/simple and external | `assess.test.ts` | Full for those conditions |
| Minutes: attendance + 1.5× duration | Full note and stated duration | Assess and conversation tests | Full for those conditions |
| Document bands | Class and count both stated | `assess.test.ts` | Full for those conditions |
| Peaks | Stored beside the baseline, not added | `methodology.test.ts` | Partial (R11) |
| Requested / assessed / agreed hours separate | `types.ts`, `assessWorkload` | Several suites | Full (D-A02, R07) |
| Daily and weekly units stay distinct | `workingTime.ts` | `workingTime.test.ts` | Full (D-A03, R08) |
| No invented rate for chasing, projects, operations, bookkeeping, attendance | `assess.ts` | Conversation tests | Full (D-A08) |
| Do not subtract AI savings | `assess.ts` minutes note | Assess tests | Full (D-A07) |

`COMPLEX_EXTERNAL_MINUTES` and `EXTERNAL_BATCH_MINUTES` exist in `benchmarks.ts` and are **not** applied. They are not approved for automatic use (D-O06).

The specification still asks for a transparent provisional range when volume is unknown. Approved decision D-A08 forbids inventing that number. The screen states that no allowance was assumed.

## 10. Staffing arrangements

| Rule | Location | Tests | Status | Limitations |
|---|---|---|---|---|
| Record outsourced / permanent / comparing / location if stated | `applyTurn.ts` | Conversation tests | Partial | Live path does not systematically ask staffing. Simulator still has a staffing question. |
| “Part time” is a provisional engagement, then one clarification | `applyTurn.ts`, `questionPolicy.ts` | `liveCorrection.test.ts` | Full (D-A05) | — |
| At 25 hours/week, mention employment as a consideration, not a decision or a price | `recommend.ts` `staffingConsiderations` | Architecture and hypothesis tests | Partial (D-A12, R13) | Uses requested or active hours, which may be the visitor’s estimate. No cost comparison. |
| Holiday cover policy on the recommendation | — | None | Not implemented (R14) | Website `/services` already lists holiday cover as a retainer inclusion. |
| Multi-person configuration | — | Blend tests forbid invented headcount | Not implemented (R31) | Scope approved; method not approved (D-O07). |

## 11. Recommendation generation

| Rule | Location | Tests | Status | Limitations |
|---|---|---|---|---|
| On-screen leading recommendation: role, why, responsibilities, requested hours, staffing without a price | `recommend.ts` `clientResult`; `AssessmentSummary.tsx` | `architecture.test.ts`, `hypothesis.test.ts` | Partial (R19, D-A18) | No alternatives, coverage comparison, process advice, PDF, or team configuration. |
| Missing weekly range described as a method limit | `OUTSTANDING_RANGE` | `stoppingRules.test.ts` | Full (D-A13) | — |
| Empty “not confirmed” rows omitted | `clientResult` | `architecture.test.ts` | Full | — |
| Model must not announce the role or a price in chat | Instructions; `BLOCKED_REPLY` | `applyTurn.test.ts` | Full as a strip rule | Stripping a price is not the same as answering from an approved schedule (R15). |

## 12. Input validation and misuse prevention

| Rule | Location | Tests | Status | Limitations |
|---|---|---|---|---|
| Body 80,000; message 2,000; 40 messages; 24 visitor turns | `applyTurn.ts` | `applyTurn.test.ts` | Full as implemented | — |
| JSON schema, coerce, empty reply rejected | `turnSchema.ts`, `coerceModelTurn` | `applyTurn.test.ts` | Full as implemented | — |
| Model numbers must appear in visitor text | `applyTurn.ts` | `applyTurn.test.ts` | Full as implemented | — |
| Prices, “I recommend”, salary, recruitment fee, on-cost stripped | `BLOCKED_REPLY` | Price-absence tests | Full as a safety strip | Does not answer A13/A16. |
| In-memory rate limits | `throttle.ts`, function | Handler tests cover model 429, not the window | Partial (R30) | Not a global spend cap (D-O05). |
| API key not in browser source | Function only | `turnHandler.test.ts` | Full in source | Production key not inspected. |
| Pre-model injection gate and transcript reconstruction | — | None | Not implemented | Proposed in D-O01; not approved to build. |
| Client record accepted if shape matches | `isRecord` | — | Implemented, and a known limitation | Forged record can be submitted. |

## Rules that exist only as instructions to the model

Several methodology rules are written in `ASSESSMENT_INSTRUCTIONS` and then re-checked, or not re-checked, in deterministic code. Examples: keep a range as a range; do not treat invoicing as generic operations; do not default to Executive Assistant. Deterministic code is the authority after the model returns. The prompt is not a substitute for a missing parser.

## What this inventory does not authorise

- New benchmarks, headcount, prices, or role labels.
- Treating keyword scores as the approved long-term classification method.
- Treating 13 December “next three actions” as already built. They were not built. Application code has not changed since `d2c1d73`.
