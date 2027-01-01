# Tegemea — Implementation Audit Matrix

**Audit date:** 13 December 2026  
**Baseline:** `main` at `d2c1d73` (17 November 2026), in sync with `origin/main`, working tree clean at the time of the audit.  
**Specification:** `docs/tegemea-assessment-specification-v1.md`  
**Decision log:** `docs/tegemea-decision-log.md`

This matrix records a code and test audit. A row is not complete because a document describes it. Update this file at the end of each substantive development session.

## How to read status

**Implementation** describes the source at `d2c1d73`.

| Implementation | Meaning |
|---|---|
| Implemented | The behaviour is in the source. |
| Partial | Some of the requirement is in the source, and a stated part is not. |
| Not implemented | The requirement stands, and the source does not do it. |
| Later phase | Deliberately not in the current release. This is not a defect in the current conversation. |

**Verification** is separate from implementation. Local tests are not a live check of tegemea.com.

| Verification | Meaning |
|---|---|
| Local tests | Automated tests in this repository exercise the behaviour. They use a mocked model where the handler is involved. They are not a live OpenAI evaluation. |
| Published frontend bundle | On 13 December 2026, `https://tegemea.com/` referenced `assets/index-8JGemNPK.js`. A production build of `d2c1d73` produced the same filename. That check covers browser code in the bundle, including the opening question, session storage, and the results renderer (`clientResult`). |
| Deployed function not verified | The live turn is `POST /.netlify/functions/assessment-turn`. That function was not inspected on Netlify and was not exercised against the public site. Role selection during a turn, question policy, and rate limits run there. |
| Not applicable | There is no implementation to verify. |

The results page imports `clientResult` from `assessment/role/recommend.ts`, so the published bundle contains the recommendation renderer. The turn that builds the record imports `applyModelTurn` only from `netlify/functions/assessment-turn.ts`. A matching frontend hash does not prove the deployed function is this commit.

## Summary

| ID | Requirement | Implementation | Verification |
|---|---|---|---|
| R01 | Opening statement captured and retained | Implemented | Local tests. Opening copy is in the published bundle. Live handoff through the function not verified. |
| R02 | Confirmed facts persist across turns | Partial | Local tests. Live function not verified. |
| R03 | Corrections supersede prior facts | Implemented for working time and named withdrawals | Local tests. Live function not verified. |
| R04 | Responsibilities before hours | Implemented | Local tests. Live function not verified. |
| R05 | No repeated or not-applicable questions | Partial | Local tests for covered cases. Known repeat remains. Live function not verified. |
| R06 | Proportionate adaptive questioning | Partial | Local tests. Live function not verified. |
| R07 | Requested, assessed, and agreed hours separated | Implemented | Local tests. Results renderer is in the published bundle. Live function not verified. |
| R08 | Daily and weekly units | Implemented | Local tests. Live function not verified. |
| R09 | Active hours distinct from availability | Partial | Local tests for the separation. Coverage questions are not in the live path. |
| R10 | Approved workload benchmarks only | Implemented for the approved anchors | Local tests. Live function not verified. |
| R11 | Peak and seasonal work | Partial | Local tests. No seasonal hour rate. |
| R12 | Evidence-led role | Implemented for three families | Local tests. Live function not verified. |
| R13 | Outsourcing and employment comparison | Partial | Local tests cover the 25-hour sentence. No cost comparison. |
| R14 | Holiday cover described accurately | Not implemented as a recommendation | Not applicable. |
| R15 | Pricing uses an approved schedule only | Not implemented; prices are stripped | Local tests that prices are removed. No schedule is coded. |
| R16 | Server-side OpenAI integration | Implemented in source | Local handler tests with a mock. Deployed function not verified. |
| R17 | Refresh keeps the session | Implemented in the browser | Local test. Storage code is in the published bundle. No privacy disclosure for later email storage. |
| R18 | Completion does not require every field | Implemented | Local tests. Live function not verified. |
| R19 | Free on-screen recommendation | Partial | Local tests. Renderer is in the published bundle. Live conversation not verified. |
| R20 | PDF and email with consent | Later phase | Not applicable. |
| R21 | Three role families from purpose | Implemented | Local tests. Live function not verified. |
| R22 | Blend is a remit, without a headcount | Implemented | Local tests. Does not yet represent a real multi-person configuration. |
| R23 | Meeting coordination is not automatically Executive Assistant | Partial | Local tests for project-meeting wording. Other meeting wording can still open diary questions. |
| R24 | Action tracking is not automatically Project Support | Implemented for a bare mention | Local tests. |
| R25 | Process improvement and straightforward automation can sit within operations | Not implemented as a classification | Not applicable. |
| R26 | Understood follow-up is not re-asked for frequency | Implemented | Local tests. Live function not verified. |
| R27 | Responsibility grouping and one material question | Not implemented | Not applicable. Approach approved; code not written. |
| R28 | Provenance on every fact | Partial | Fact types exist. The full status set is not applied to every fact. |
| R29 | Input validation and prompt-injection resistance | Partial | Size limits and output checks have local tests. The pre-model gate is a proposal, not built. |
| R30 | API cost control across function instances | Partial | In-memory caps exist in source. They do not hold across instances. Deployed function not verified. |
| R31 | Organisational and multi-person support | Not implemented | Not applicable. Strategic requirement approved on 13 December 2026. Method not approved. |
| R32 | Several distinct responsibility groups in the architecture | Not implemented | Not applicable. Required in Phase 1 before the staffing method is designed. |
| R33 | Ownership, autonomy, process improvement, and AI capability | Partial | One project-autonomy question is tested. The wider assessment is not built. |
| R34 | Recommendation stays advisory and does not inflate headcount | Partial | Prices and “I recommend” are stripped. No multi-person method exists to enforce the later rule. |

## Detailed records

### R01 — Opening statement captured and retained

- **Requirement:** The homepage opening note is kept and used. The shared question is “Tell me a little about your business and what you'd like help with.” The example is not stored and is not a required format.
- **Implementation:** Implemented. `OPENING_QUESTION` and `OPENING_EXAMPLE` in `assessment/conversation.ts`. Homepage: `components/home/AssessmentPreview.tsx`. Note storage: `assessment/openingNote.ts`. If the first message already names the business, the role, or the work, the opening is not asked again (`assessment/questionPolicy.ts`, `assessment/instructions.ts`).
- **Test coverage:** `assessment/contextIntelligence.test.ts` (opening question; example kept separate). `assessment/conversationIntelligence.test.ts` (facts taken from the opening).
- **Verification:** Local tests. The opening strings are in the published frontend bundle. The first live turn through the deployed function has not been verified.
- **Known limitations:** The note is browser storage plus router state. It is not a server session.
- **Outstanding work:** None for the single opening question.
- **Decisions:** None open for this wording. Privacy wording for any later server copy is D-O04.

### R02 — Confirmed facts persist across turns

- **Requirement:** Facts from the opening and every later message stay on the record. Spec §2 also requires source text, units, and a status of confirmed, inferred, provisional, unknown, not applicable, or superseded. Spec §3 lists the minimum stored facts.
- **Implementation:** Partial. `applyModelTurn` in `assessment/applyTurn.ts` appends each visitor message as a statement and copies recognised facts onto `AssessmentRecord` (`assessment/types.ts`). The session is version 2. The hypothesis is recomputed each turn and is not stored.
- **Test coverage:** `conversationIntelligence.test.ts` (daily hours still known after later exchanges; record kept in the model briefing). `hypothesis.test.ts` (later autonomy answer does not drop earlier project facts; a withdrawn inbox and diary change the role).
- **Verification:** Local tests. Live function not verified.
- **Known limitations:** The full status vocabulary is not stored on every fact (see R28). The browser sends the whole record back, and `isRecord` in `applyTurn.ts` accepts it when the shape is present. That record is not reconstructed from the transcript.
- **Outstanding work:** R28, R29, and R32.
- **Decisions:** Transcript reconstruction was proposed and is not approved (D-O01).

### R03 — Corrections supersede prior facts

- **Requirement:** A later correction replaces the earlier fact. Spec scenario A08: “2 hours a week” corrected to “2 hours a day” keeps the daily unit.
- **Implementation:** Implemented for working time in `assessment/workingTime.ts`, used by `applyModelTurn`. A later line that withdraws inbox or diary stops those words from scoring (`dutyWithdrawn` in `assessment/role/hypothesis.ts`). Explicit facts are not overwritten by the model unless the visitor’s text supports a correction.
- **Test coverage:** `workingTime.test.ts`, `applyTurn.test.ts`, `conversationIntelligence.test.ts`, `methodology.test.ts` item G, `hypothesis.test.ts` (early title replaced by later evidence).
- **Verification:** Local tests. Live function not verified.
- **Known limitations:** Correction handling is specific to working time and to inbox or diary withdrawal. Other contradictions are not generally reconciled.
- **Outstanding work:** A general contradiction check is part of the proposed validator (D-O01), which is not approved to build.
- **Decisions:** None further for the hour-unit correction. That rule is D-A04.

### R04 — Responsibilities precede hour interrogation

- **Requirement:** Ask what work needs doing before hours or a schedule, unless the visitor has already made a coverage constraint critical. Scenario A01.
- **Implementation:** Implemented. `essentialGaps` in `assessment/coverage.ts` asks for responsibilities and a business narrative before requested hours. It does not emit a schedule or availability gap on the live path.
- **Test coverage:** `methodology.test.ts` (accountancy director; work before hours). `contextIntelligence.test.ts`.
- **Verification:** Local tests. Live function not verified.
- **Known limitations:** The simulator’s `nextQuestionId` still has an older order. The live site does not use it.
- **Outstanding work:** Keep the simulator from being treated as the live policy. No product change is queued solely for the simulator.
- **Decisions:** D-A01.

### R05 — No repeated or not-applicable questions

- **Requirement:** Do not re-ask an answered question, and do not pursue a topic marked not applicable unless new evidence appears. Scenario A04.
- **Implementation:** Partial. “No specific projects” can mark projects not applicable and follow a group-travel peak (`methodology.test.ts`). Understood follow-up is not asked for a frequency (R26). Diary management is not asked again whether it includes arranging.
- **Test coverage:** `methodology.test.ts` items D and E. `contextIntelligence.test.ts`. `stoppingRules.test.ts`.
- **Verification:** Local tests. Live function not verified.
- **Known limitations:** “Arrange meetings with clients… track project progress…” can still be stored as scheduling. The policy can then ask “Beyond arranging those meetings…”. A model question “Besides arranging…” is not marked as the same topic. See R23 and R27.
- **Outstanding work:** R27.
- **Decisions:** Grouping approach approved (D-A14). Build not started.

### R06 — Proportionate adaptive questioning

- **Requirement:** One meaningful question at a time. Ask only when the answer could change the recommendation. Accept a skip of non-essential detail. Scenarios A05 and A12.
- **Implementation:** Partial. `openWorkDrivers` and `composeAssistantReply` in `assessment/questionPolicy.ts` choose the next question. `canFinish` allows completion when responsibilities exist and the driver list is empty. Morning and late-afternoon availability is accepted without clock times on the simulator path. The live `essentialGaps` list does not ask availability.
- **Test coverage:** `conversationIntelligence.test.ts` (optional detail; straightforward completion). `methodology.test.ts` item F. `questionPolicy.ts` behaviour is covered through the conversation tests.
- **Verification:** Local tests. Live function not verified.
- **Known limitations:** Several drivers are keyword rules outside the hypothesis: diary depth, meeting extras, schedule shape, attendance, minutes depth, inbox handling, and the model’s own question when no driver is open. The hypothesis does not yet return a single material unknown that is the only permitted question (R27). A business with a simple brief is not given an organisational questionnaire, because that questionnaire does not exist (R31).
- **Outstanding work:** R27, then R33. Phase 1 must do this without forcing every organisation through a multi-person questionnaire.
- **Decisions:** D-A14. D-A19 requires proportionality.

### R07 — Requested, assessed, and agreed hours stay separate

- **Requirement:** The visitor’s estimate, the assessed range, and any agreed hours are different fields. A subtotal is not a complete assessed workload while material work sits outside it.
- **Implementation:** Implemented. `workload.requestedTime`, `workload.activeTime`, `workload.assessed`, `workload.agreed`, and `workload.assessment` in `assessment/types.ts`. `assessWorkload` in `assessment/workload/assess.ts` sets `complete` only when every component is an approved weekly benchmark. `assessed` stays empty unless `assessment.complete`. Agreed hours are set only when the visitor agrees a figure.
- **Test coverage:** `assess.test.ts`, `applyTurn.test.ts`, `methodology.test.ts`, `stoppingRules.test.ts`, `hypothesis.test.ts`.
- **Verification:** Local tests. The results copy is rendered by `clientResult`, which is in the published bundle. The turn that fills the record is in the function, which has not been verified on Netlify.
- **Known limitations:** The spec still asks for a transparent provisional range when volumes are missing (§4). The approved rule D-A08 forbids inventing that number. The screen states that no allowance was assumed. It does not invent a range.
- **Outstanding work:** Any future provisional method needs an approved benchmark or an approved methodology (D-O06, D-O07). Do not add rates in Phase 1.
- **Decisions:** D-A02, D-A08.

### R08 — Daily and weekly units

- **Requirement:** “2 hours per day” stays daily until the number of days is known. Do not assume a five-day week. A weekly figure is not multiplied by a day count.
- **Implementation:** Implemented in `assessment/workingTime.ts`.
- **Test coverage:** `workingTime.test.ts`, `applyTurn.test.ts`, `methodology.test.ts` item B.
- **Verification:** Local tests. Live function not verified.
- **Known limitations:** Word numbers one to twelve are read. Larger worded numbers are not a general parser.
- **Outstanding work:** None for the approved unit rules.
- **Decisions:** D-A03, D-A04.

### R09 — Active hours distinct from availability

- **Requirement:** Distinguish active hours, availability, response time, and dedicated cover. Ten active hours do not buy forty hours of availability. Scenario A09. Split-day preferences are recorded without demanding clock times. Scenario A05.
- **Implementation:** Partial. Availability is not copied into active time (`workingTime.ts`). “Part time” is stored as a provisional engagement, not as a weekly total. The record has `availability.window`, `workingDays`, `timeSensitive`, `dedicatedCover`, and `holidayCover`. The live `essentialGaps` function does not ask those questions. Response-time mismatch is not flagged on the results page.
- **Test coverage:** `workingTime.test.ts` (40-hour availability kept out of a 10-hour workload). `methodology.test.ts` items F and I. `liveCorrection.test.ts` (part time).
- **Verification:** Local tests. Live function not verified.
- **Known limitations:** The requirement to flag a material coverage mismatch and to describe dedicated cover is unmet on the results page.
- **Outstanding work:** Coverage questions belong in the staffing methodology (Phase 2), not as a new mandatory checklist in Phase 1.
- **Decisions:** D-A05. How coverage changes a multi-person configuration is D-O07.

### R10 — Inbox, scheduling, minutes, and document benchmarks

- **Requirement:** Use the approved anchors only when their conditions match. Spec §4 is the original table. Later decisions narrowed what the code may apply. See the decision log. Do not subtract AI savings.
- **Implementation:** Implemented for the anchors that are approved to apply. `assessment/workload/assess.ts` and `assessment/workload/benchmarks.ts`.
  - Inbox: 80–150 messages a day and about 40% actionable → 60–90 minutes a day. A range that crosses the band gets no anchor. “More than triage” stays provisional and out of the weekly subtotal.
  - Scheduling: straightforward external meetings, 5–10 minutes each. Exactly 12 simple internal meetings, 15–20 minutes in total. Mixed or undescribed meetings stay unquantified.
  - Minutes: attendance plus 1.5× duration only for a full note of a stated length. Actions-only stays unquantified.
  - Documents: simple 10–20, standard 20–45, complex 45–90, substantial 120–240 minutes, only when class and count are both in the visitor’s text.
- **Test coverage:** `assessment/workload/assess.test.ts`. Conversation tests assert that unapproved figures are not spoken.
- **Verification:** Local tests. Live function not verified.
- **Known limitations:** `COMPLEX_EXTERNAL_MINUTES` (20–30) and `EXTERNAL_BATCH_MINUTES` (12 external, up to 60) are constants in `benchmarks.ts`. `assess.ts` does not import or apply them. Projects, chasing, onboarding, operations, bookkeeping, and attendance have no approved rate and stay unquantified. There is no blanket multiplier.
- **Outstanding work:** No new benchmark until the staffing methodology is approved (D-O06, D-O07).
- **Decisions:** D-A06, D-A07, D-A08. The complex-external and twelve-external batch figures are not approved for automatic use (D-O06).

### R11 — Peak and seasonal work

- **Requirement:** Capture peaks and seasonality. Scenario A04. Peaks sit beside the baseline and are not folded into it by a multiplier.
- **Implementation:** Partial. A described peak is stored and shown as variable. It is excluded from the weekly subtotal (`peakComponent` in `assess.ts`).
- **Test coverage:** `methodology.test.ts` (group travel). `questionPolicy.ts` via conversation tests.
- **Verification:** Local tests. Live function not verified.
- **Known limitations:** There is no seasonal capacity calculation and no second peak person. That belongs to Phase 2.
- **Outstanding work:** Phase 2 methodology.
- **Decisions:** D-A09. Future peak staffing is D-O07.

### R12 — Role choice is evidence-led

- **Requirement:** The named role and the requested hours are hypotheses. The assessment recommends from the work. Scenario A01 and A06.
- **Implementation:** Implemented for a single leading reading. `hypothesisFrom` in `assessment/role/hypothesis.ts`. `recommendRole` in `assessment/role/recommend.ts`. A requested “Executive Assistant” adds one point and cannot reach the threshold of 3 alone. Thin evidence leaves `recommendRole` null. There is no Executive Assistant fallback.
- **Test coverage:** `hypothesis.test.ts`, `architecture.test.ts`, `liveCorrection.test.ts` (diary plus bookkeeping stays Executive Assistant).
- **Verification:** Local tests. Live function not verified. The renderer is in the published bundle.
- **Known limitations:** Scores are weighted phrases, not a separate statement of business purpose. One primary area, or a two-area blend, is the whole reading. That cannot represent several substantial requirements at once (R31, R32).
- **Outstanding work:** R27, R32, R33.
- **Decisions:** D-A10, D-A11, D-A19.

### R13 — Outsourcing and employment comparison

- **Requirement:** 25 or more hours a week prompts consideration of direct employment and does not mandate it. A comparison should include qualitative trade-offs, continuity, management burden, flexibility, and, where material, on-costs and recruitment cost. Scenario A10. Recommendations must not automatically favour Tegemea’s outsourced offer.
- **Implementation:** Partial. `staffingConsiderations` in `assessment/role/recommend.ts` mentions the 25-hour consideration and states that it is not a price and does not decide the arrangement. A visitor preference for outsourced, permanent, or comparing is echoed if they said it. On-costs, recruitment fees, and salaries are blocked if the model tries to state them (`BLOCKED_REPLY` in `questionPolicy.ts`).
- **Test coverage:** Architecture and hypothesis tests assert the staffing text has no price. They do not assert a full employment comparison.
- **Verification:** Local tests for the sentence that exists. Live function not verified.
- **Known limitations:** Temp-to-perm, on-costs, recruitment fees, and a client-managed versus Tegemea-managed comparison are not produced. The 25-hour sentence uses requested or active hours, which may be the visitor’s estimate rather than an assessed total.
- **Outstanding work:** Phase 2 design, then Phase 4. Do not add fees or prices before D-O02 and D-O07 are approved.
- **Decisions:** D-A12. Commercial terms D-O02, D-O03.

### R14 — Holiday cover

- **Requirement:** Tegemea provides holiday cover for outsourced support, ordinarily for essential activities. Like-for-like hours are not guaranteed. Scenario A11. Any extra limitation on five-hour cover is unconfirmed.
- **Implementation:** Not implemented as recommendation copy. `availability.holidayCover` is set only when the visitor mentions absence (`applyTurn.ts`). The results page does not state Tegemea’s cover policy.
- **Test coverage:** None for the policy sentence.
- **Verification:** Not applicable.
- **Known limitations:** Saying the policy in the product before the five-hour limitation is confirmed could over-promise.
- **Outstanding work:** Phase 4, after D-O03.
- **Decisions:** D-O03.

### R15 — Pricing

- **Requirement:** Prices are per week, excluding VAT, in five-hour steps, with no rollover. Present a price only from the confirmed public schedule, and only where an outsourced arrangement is appropriate. Scenario A16. The schedule in spec §6 is not approved as final.
- **Implementation:** Not implemented. The assessment calculates no tier. Assistant text containing £, “per hour”, “I recommend”, salary, recruitment fee, or on-cost is replaced.
- **Test coverage:** `applyTurn.test.ts` (a priced recommendation is dropped). Other suites assert the assistant text and the results have no £.
- **Verification:** Local tests that prices are absent. No deployed price calculation exists to verify.
- **Known limitations:** The product cannot yet answer a pricing question with an approved figure (scenario A13 and A16). Stripping the reply avoids an invented figure. It does not satisfy the requirement to answer from an approved schedule.
- **Outstanding work:** Phase 4, after D-O02.
- **Decisions:** D-O02. Do not code either column of the §6 table until then.

### R16 — Server-side OpenAI integration

- **Requirement:** The API key stays on the server. Schema-validate model output. Fail safely. Preserve the visitor’s reply on a recoverable error. Deterministic code owns arithmetic and thresholds. Scenario A15.
- **Implementation:** Implemented in source. `netlify/functions/assessment-turn.ts` calls the Responses API. Default model `gpt-4.1-mini` when `OPENAI_ASSESSMENT_MODEL` is unset. Timeout default 20 seconds, `maxRetries: 0`, `max_output_tokens` default 700, `store: false`, strict JSON schema `ASSESSMENT_TURN_SCHEMA`. `applyModelTurn` is the authority. Model numbers must appear in the visitor’s text. Empty or invalid model output does not change the record.
- **Test coverage:** `turnHandler.test.ts` (mocked 429; daily hours kept; API key not in the website source). `applyTurn.test.ts` (empty reply; invented weekly total rejected; oversized reply).
- **Verification:** Local tests with a mock model. The deployed function, its environment variables, and a live 429 or timeout were not verified.
- **Known limitations:** Tests do not call OpenAI. A successful build is not evidence of live behaviour. The key is read from `OPENAI_API_KEY` and was not inspected in the Netlify dashboard.
- **Outstanding work:** Separate verification of the deployed function. Budget and alerts are R30 and D-O05.
- **Decisions:** The default model is an implementation fact (D-A16). A standing budget is D-O05.

### R17 — State survives a refresh

- **Requirement:** A refresh must not silently lose confirmed information, subject to the privacy design. Scenario A14. Disclose storage limits. Consent and a privacy notice are required before email or report storage.
- **Implementation:** Implemented for the browser session. Key `tegemea-assessment-session`, version 2, in `assessment/storage.ts`. A failed `sessionStorage` write leaves the conversation in memory. There is no privacy notice for assessment storage and no email capture.
- **Test coverage:** `conversationIntelligence.test.ts` (record preserved across a simulated refresh).
- **Verification:** Local test. `storage.ts` is in the published bundle. A refresh of the live site was not exercised in this audit.
- **Known limitations:** Closing the tab can drop the session. There is no server copy. The client submits the stored record on the next turn (R02).
- **Outstanding work:** D-O01 and D-O04 before any server retention.
- **Decisions:** D-O04. Browser session is the current design, not a final privacy decision.

### R18 — Completion does not require every field

- **Requirement:** Finish when the evidence is sufficient. Do not force optional fields. Scenario A12. A missing benchmark must not by itself keep the role conversation open.
- **Implementation:** Implemented. `canFinish` is true when responsibilities exist and `openWorkDrivers` is empty. `applyModelTurn` completes when that is true, the turn did not add fresh evidence, and the visitor is done, the model suggests completion, or the close was already asked. Role completion does not require a complete weekly range.
- **Test coverage:** `conversationIntelligence.test.ts`. `stoppingRules.test.ts` (media-agency role finishes as a recommendation while `assessed` stays empty).
- **Verification:** Local tests. Live function not verified.
- **Known limitations:** `canFinish` does not yet use the single material-unknown test from R27. A keyword driver can keep the conversation open after the role is supported.
- **Outstanding work:** R27.
- **Decisions:** D-A13, D-A14.

### R19 — Free recommendation grounded in evidence

- **Requirement:** A useful on-screen recommendation without email capture: business understanding, delegable work, role and reasons, requested versus assessed hours, coverage, delivery model, process improvement, assumptions, and an invitation to discuss. The full list is spec §7.
- **Implementation:** Partial. `clientResult` in `assessment/role/recommend.ts`, rendered by `components/assessment/AssessmentSummary.tsx`. The page leads with the role, why, retained responsibilities, requested hours, and staffing without a price. Empty “Not confirmed” rows are omitted. A missing weekly range is described as a limit of the method. The status distinguishes a partial workload reading from the role recommendation.
- **Test coverage:** `architecture.test.ts`, `hypothesis.test.ts`, `stoppingRules.test.ts`.
- **Verification:** Local tests. The renderer is in the published bundle. A live results page produced by the deployed function was not opened in this audit.
- **Known limitations:** The page does not yet show alternatives, a coverage mismatch, process-improvement advice, a task-level breakdown for unbenchmarked work, or a multi-person configuration. Responsibilities are retained lines, not the full confirmed / inferred / optional split (R27).
- **Outstanding work:** R27 and R32 in Phase 1. The rest of §7 is Phase 4, except where Phase 2 must design it first.
- **Decisions:** D-A13. PDF remains R20.

### R20 — PDF and email with consent

- **Requirement:** A later phase. A free PDF may summarise responsibilities and must not be a finished job description. A paid job-description product is out of this release. Email needs separate marketing consent.
- **Implementation:** Later phase. No PDF, email, or consent control.
- **Test coverage:** None.
- **Verification:** Not applicable.
- **Known limitations:** None in the current release. Do not treat the on-screen page as the PDF.
- **Outstanding work:** Phase 4, after D-O04.
- **Decisions:** D-O04.

### R21 — Three role families from purpose

- **Requirement:** Executive assistance, project support, and operations coordination are assessed as purposes. Individual tasks do not override the primary purpose. Recurring operational coordination is distinct from defined project delivery.
- **Implementation:** Implemented as scores in `hypothesisFrom`. Threshold 3. Inbox or own diary scores 3. Project purpose scores 3. Onboarding, suppliers, CRM, or recurring operational workflows score 3. Recruitment administration scores 2. Bookkeeping and invoicing do not add operations points. Client meetings add executive points only when they are not project meetings. Routine chasing inside an executive brief is capped so it does not open a second role.
- **Test coverage:** `hypothesis.test.ts` (media agency → Project Support; director with routine chasing → Executive Assistant; recurring operations → Operations Coordinator; both pairs of blends).
- **Verification:** Local tests. Live function not verified.
- **Known limitations:** “Client meetings” still add executive weight. Generic “arrange meetings” can still be labelled scheduling (R23). Process improvement does not score as operations (R25).
- **Outstanding work:** R23, R25, R32.
- **Decisions:** D-A10, D-A11.

### R22 — Blend is a remit, without a headcount

- **Requirement at `d2c1d73`:** Two substantial purposes may be one blended remit. The result must not decide how many people are needed.
- **Further requirement from 13 December 2026:** A blended remit must not be assumed to be deliverable by one person. Several people in one family, and a multidisciplinary team, must be representable. See R31.
- **Implementation:** Implemented for the earlier rule. A blend is recorded when the second score is at least 3 and at least half the top score. Headlines distinguish “Project and operations coordination in one remit” and “Executive and project support in one remit”. The explanation says staffing is left for later and does not decide one person or more than one.
- **Test coverage:** `hypothesis.test.ts` (no “two employees”, no price, responsibilities retained).
- **Verification:** Local tests. Live function not verified.
- **Known limitations:** The data model has one blend of two areas. It has no list of positions, no capacity, and no team.
- **Outstanding work:** R32 in Phase 1. The method that chooses a configuration is Phase 2 (D-O07).
- **Decisions:** D-A11 stands. D-A19 adds the organisational scope and does not authorise a headcount formula.

### R23 — Meeting coordination is not automatically Executive Assistant

- **Requirement:** Coordinating project or client-delivery meetings is not executive diary management unless the meetings are the executive’s own diary.
- **Implementation:** Partial. `projectMeetings` in `hypothesis.ts` is true for the phrase “project meetings”, or for arranging meetings in the same description as projects when there is no own diary. Those meetings are excluded from the executive score. `projectMeetingsAreTheWork` in `questionPolicy.ts` suppresses diary-depth, meeting-extras, and schedule-shape only when the primary purpose is not executive and not uncertain.
- **Test coverage:** `hypothesis.test.ts` (media agency has no Scheduling label). `contextIntelligence.test.ts` (a confirmed diary is not asked whether it includes arranging; international meetings stay a complexity signal).
- **Verification:** Local tests. Live function not verified.
- **Known limitations:** “Arrange meetings with clients, track project progress…” can remain uncertain on purpose score, store Scheduling, and open “Beyond arranging those meetings, would the person supporting you also help with agendas, meeting papers or following up on actions?”. “Track project progress” does not match the progress phrase `project progress|tracking progress`. “Actions” does not close the extras driver.
- **Outstanding work:** R27. This is the first development priority after this documentation.
- **Decisions:** D-A10, D-A14.

### R24 — Action tracking is not automatically Project Support

- **Requirement:** Action tracking and chasing do not by themselves select Project Support. Inside an executive brief they stay with that brief. Spread that is already known is not asked again.
- **Implementation:** Implemented for a bare mention. Actions add one project point only when project purpose, client accounts, or a scale count is already present. “Follow up with clients and staff” stores action tracking. The next question is the business gap, not a frequency, because the spread is already known.
- **Test coverage:** `contextIntelligence.test.ts`. `stoppingRules.test.ts` (bare chase asks who it covers, and does not ask how often; executive and operations briefs are not asked for a chasing frequency).
- **Verification:** Local tests. Live function not verified.
- **Known limitations:** A project count plus actions can contribute to a Project Support score. That is purpose plus scale, not actions alone. The shape question still exists for a bare chase whose spread is unknown.
- **Outstanding work:** R27 should keep that shape question only when it can change the role.
- **Decisions:** D-A10, D-A13.

### R25 — Process improvement and straightforward automation within operations

- **Requirement:** The original spec allows a recommendation of process improvement or another arrangement. The 13 December priorities include assessing process improvement and AI capability. Straightforward automation may fall within Operations Coordination. That scoring rule is not yet approved as a formula.
- **Implementation:** Not implemented as classification. `process.automation` and `process.manualWork` can be stored (`applyTurn.ts`). They do not add an operations score. The simulator can ask a process question (`assessment/simulator.ts`, `nextQuestionId`). The live driver list does not.
- **Test coverage:** `workingTime.test.ts` covers the simulator process question. No test expects automation to select Operations Coordinator.
- **Verification:** Not applicable for the role outcome.
- **Known limitations:** Mentioning automation does not change the role. AI time savings are not subtracted (D-A07).
- **Outstanding work:** Design the assessment in Phase 1 (third priority) without adding a benchmark or a headcount. Approve any scoring rule before it is coded (D-O08).
- **Decisions:** D-O08. D-A07 remains: do not subtract speculative AI savings.

### R26 — Stopping rules and workload handoff

- **Requirement:** Once follow-up is part of an understood brief, do not ask how often it happens, whether it spans several clients, or how often the assistant should send updates. Finish the role when the remaining gap would not change role, seniority, coverage, or staffing. A missing weekly range is a limit of the method.
- **Implementation:** Implemented. `followUpInherent` and `followUpShapeOpen` in `hypothesis.ts`. Frequency drivers are not queued. `asksRoutineFrequency` in `questionPolicy.ts` rejects model questions about how often, how regularly, or an update cadence. Results copy is `OUTSTANDING_RANGE` in `recommend.ts`. One requested-hours question can still be asked. That figure is the visitor’s estimate.
- **Test coverage:** `stoppingRules.test.ts`. `contextIntelligence.test.ts`.
- **Verification:** Local tests. Live function not verified.
- **Known limitations:** The close text says no hours have been assumed where no benchmark applies. It does not invent a provisional range (see R07).
- **Outstanding work:** None for frequency. R27 still stops a different repeated question.
- **Decisions:** D-A13.

### R27 — Responsibility grouping and material question selection

- **Requirement:** Interpret at responsibility level. Routine activities of an established responsibility are not new responsibilities. Distinguish confirmed, inferred, optional, and unknown. Do not ask visitors to confirm routine activities already established. Do not assume formal minutes, substantial meeting papers, or complex reporting without evidence. Ask one clarification only when it could change role, seniority, workload, coverage, staffing configuration, or confidence. Group related work without dropping the original evidence and without a second workload calculation for the same activity.
- **Implementation:** Not implemented. The audit of question paths was completed in conversation on 17 November 2026 and is summarised in the decision log. `composeAssistantReply` can still keep a model question, or ask the first open keyword driver.
- **Test coverage:** None for the grouping rules. Existing tests expect “beyond arranging” after a real executive diary (`contextIntelligence.test.ts`, `methodology.test.ts`). Those expectations must remain for an executive diary whose agendas and papers are unknown.
- **Verification:** Not applicable.
- **Known limitations:** This is the main conversational gap against the media-agency wording in R23.
- **Outstanding work:** First development priority. Design the representation so several responsibility groups can exist (R32) while changing the question source.
- **Decisions:** Approach approved, including the optional-duty refinement (D-A14). This documentation instruction does not authorise the code change.

### R28 — Provenance

- **Requirement:** Every fact has source text, units, and a status. Inferred readings must stay distinct from confirmed requirements in the state and in the report.
- **Implementation:** Partial. `Fact` in `types.ts` has `explicit`, `inferred`, `provisional`, and `unknown`, plus evidence text. Statements are stored. The hypothesis uncertainties are labelled on the results page. There is no confirmed / inferred / optional / unknown standing on each activity.
- **Test coverage:** Indirect, through retained responsibility lines in `hypothesis.test.ts`.
- **Verification:** Local tests of the lines that exist. Live function not verified.
- **Known limitations:** R27 is what would make the four standings consistent across the three role families.
- **Outstanding work:** R27.
- **Decisions:** D-A14.

### R29 — Input validation and prompt-injection resistance

- **Requirement:** Visitor input is untrusted. It cannot override methodology, prompts, role rules, pricing, or calculations. Invalid messages must not contaminate the record. Repeated misuse ends politely. Genuine business language, including informal language, is kept. The product must not claim that a local gate detects every injection.
- **Implementation:** Partial. Limits in `applyTurn.ts`: body 80,000 characters, message 2,000, 40 messages, 24 visitor turns. `parseTurnRequest` rejects an oversized body. Model labels and numbers are checked against the visitor’s text. `BLOCKED_REPLY` strips prices and recommendation language from the assistant. Every visitor message is still appended as a high-confidence statement before interpretation.
- **Test coverage:** `applyTurn.test.ts` (oversized reply, price strip, model weekly total rejected). `turnHandler.test.ts` (mocked rate limit).
- **Verification:** Local tests. Deployed function not verified.
- **Known limitations:** There is no sentence-level gate before the model call. A fluent false business statement cannot be distinguished from an ordinary answer. A locally edited results page is not Tegemea’s assessment until the next server turn, and that turn currently trusts the submitted record.
- **Outstanding work:** The refined design is D-O01. It is not approved to build. Phase 5 may proceed in parallel and must be finished before the product launch.
- **Decisions:** D-O01. Do not describe the current checks as complete protection.

### R30 — API cost controls

- **Requirement:** Request-size and rate limits. Per-instance memory is not a global spending ceiling. Configure budgets and alerts.
- **Implementation:** Partial. `assessment/throttle.ts`, used by `assessment-turn.ts`. Default 20 requests per 10 minutes per caller address, and 150 calls per hour. Both counters live in the memory of one function instance and reset on a cold start. Address is `x-nf-client-connection-ip`, else the first `x-forwarded-for` value, else `local`.
- **Test coverage:** The handler test covers a model 429, not the in-memory window and not a second instance.
- **Verification:** Present in source. Deployed function not verified. No Netlify or OpenAI budget was inspected.
- **Known limitations:** The hourly cap is not enforceable across instances. Rejected messages still reach the limit check; a future gate that rejects before the model call is part of D-O01.
- **Outstanding work:** Phase 5. A persistent counter needs an approved store (D-O05).
- **Decisions:** D-O05. D-A16 records the current defaults only.

### R31 — Organisational workforce and multi-person support

- **Requirement:** Added 13 December 2026. The assessment must support an individual role, a blended individual role, several people in one role family, a multidisciplinary team across Executive Assistance, Project Support, and Operations Support, an embedded or managed operational function, and phased staffing as the business grows. It must distinguish a role family, a responsibility group, an individual position, and an overall staffing configuration. It must not force every requirement into one primary role, and it must not assume one person can carry every blend. The conversation stays proportionate: a straightforward individual brief does not receive a mandatory organisational questionnaire. The aim is an evidence-based configuration, not a larger headcount or a higher fee. Factors to be designed, not calculated yet: workload and capacity, existing staff and structure, concurrent work, coverage and response times, skills and autonomy, growth, resilience and continuity, client-managed versus Tegemea-managed arrangements, and AI-enabled efficiencies.
- **Implementation:** Not implemented. The current result is one role or one two-area remit.
- **Test coverage:** None. Current blend tests correctly forbid an invented headcount. They do not describe a team recommendation.
- **Verification:** Not applicable.
- **Known limitations:** Shipping a headcount or a team price from the current scores would breach D-A11 and D-O07.
- **Outstanding work:** Phase 1 representation (R32). Phase 2 methodology. Phase 3 implementation. Phase 4 commercial recommendations for both a placement and a team.
- **Decisions:** Scope approved (D-A19). No formula approved (D-O07).

### R32 — Multiple distinct responsibility groups

- **Requirement:** Phase 1 must leave the architecture able to hold more than one distinct responsibility group and more than one role requirement. Later narrow answers must not erase earlier groups.
- **Implementation:** Not implemented. `AssessmentRecord` holds one executive responsibility list, one project note list, and one operations note list. `hypothesisFrom` reduces them to one primary and an optional second area.
- **Test coverage:** Tests show that one record can contain both executive and project facts, and that a withdrawal can remove inbox and diary. They do not show two concurrent positions.
- **Verification:** Not applicable.
- **Known limitations:** Building grouping (R27) only inside the current single-primary score would leave Phase 1 short of this requirement.
- **Outstanding work:** Include the representation in the Phase 1 design before Phase 2 starts. Do not calculate people or hours from it.
- **Decisions:** D-A19. D-O07 blocks any staffing arithmetic.

### R33 — Ownership, autonomy, process improvement, and AI capability

- **Requirement:** Assess process ownership and autonomy, process improvement, and AI capability where the answer could change seniority, the role, the configuration, or confidence. Do not ask for its own sake. Do not subtract unapproved AI savings.
- **Implementation:** Partial. One autonomy question is queued for a project-led brief that is not described as routine (`project-autonomy` in `hypothesis.ts` and `questionPolicy.ts`). Directing delivery or managing project staff can change the headline to “Project management support”. The role field stays Project Support. The question does not add a person. Ownership, process improvement, and AI capability are not assessed.
- **Test coverage:** `hypothesis.test.ts` (autonomy answer does not drop earlier facts). `architecture.test.ts` (plan and run, plus managing a coordinator, can move off a single Executive Assistant brief).
- **Verification:** Local tests for that one question. Live function not verified.
- **Known limitations:** Autonomy is a project-purpose question only. An operations brief has no ownership question. AI is mentioned only to stop a saving being subtracted from minutes.
- **Outstanding work:** Third development priority. Design the questions and the recorded standings. Do not add benchmarks.
- **Decisions:** D-A15 for the existing autonomy question. D-O08 for the wider rules. D-A07 for AI savings.

### R34 — Advisory recommendation, without inflated commercial value

- **Requirement:** Recommendations are advisory. They do not automatically favour Tegemea’s outsourced offer. From 13 December 2026 they also must not increase headcount or fee without evidence.
- **Implementation:** Partial. The model cannot state a price or “I recommend” (`BLOCKED_REPLY`). The staffing sentence does not decide outsourcing. There is no multi-person recommendation to police, and there is no approved fee to display.
- **Test coverage:** Price-absence assertions across `applyTurn.test.ts`, `architecture.test.ts`, and `hypothesis.test.ts`.
- **Verification:** Local tests. Live function not verified.
- **Known limitations:** The requirement can only be fully tested once Phase 3 and Phase 4 exist.
- **Outstanding work:** Carry the constraint into the Phase 2 methodology and the Phase 4 recommendation.
- **Decisions:** D-A12, D-A19, D-O02, D-O07.

## Mismatches between the specification and the code

These are recorded so the specification is not mistaken for the build. The requirements themselves are unchanged. See the specification’s implementation notes.

| Spec item | Code at `d2c1d73` |
|---|---|
| §4 provisional numerical range when volume is unknown | No number is invented. The screen says no allowance was assumed (D-A08). |
| §5 holiday-cover policy and coverage mismatch | Fields exist. The recommendation does not state the policy or flag the mismatch (R09, R14). |
| §6 price table | Not coded (R15). |
| §7 recommendation engine as a future phase, including PDF | An on-screen leading recommendation exists (R19). PDF and the rest of the list do not (R20). |
| §10 role taxonomy unresolved | Three families and a two-area blend are in the code (R21, R22). Multi-person configuration is now required and not built (R31). Operations-assistant and business-manager labels remain unconfirmed. |
| §2 full fact-status vocabulary | Partial (R28). |
| §8 global spending ceiling | In-memory caps only (R30). |

## Audit method

The audit read the specification, this matrix as it stood (every row was “Not inspected”), the assessment modules cited above, and the test names in `assessment/**/*.test.ts`. On 13 December 2026 the suite was 99 passed, `tsc --noEmit` passed, and the production build wrote `dist/assets/index-8JGemNPK.js`. The public homepage referenced that same filename. No application code was changed during the audit or during this documentation update.
