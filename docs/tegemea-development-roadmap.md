# Tegemea — Development Roadmap

**Recorded:** 13 December 2026  
**Baseline:** `main` at `d2c1d73`  
**Specification:** `docs/tegemea-assessment-specification-v1.md`  
**Audit:** `docs/tegemea-requirements-audit-matrix.md`  
**Decisions:** `docs/tegemea-decision-log.md`

Update the status of the active phase at the end of each substantive development session.

Security (Phase 5) may be developed in parallel with Phases 1 to 4. It must be complete before the assessment is treated as launched. The marketing site and the assessment are already published at tegemea.com. That publication is not Phase 6 and does not close Phase 5.

No phase below authorises a new workload benchmark, a headcount formula, or a price. Those wait for an approved methodology and, for prices, a confirmed schedule.

## Phase 1 — Consolidate and complete assessment intelligence

**Status:** In progress. Documentation of the `d2c1d73` baseline is in place as of 13 December 2026. The three development priorities below have not been built.

**Outcome:** The conversation understands the work, keeps every distinct responsibility group, asks only a material question, and recommends a role family without pretending that a missing benchmark is a missing answer. The architecture can represent more than one responsibility group and more than one role requirement. It does not yet calculate how many people are needed.

**Deliverables:**

- Responsibility grouping. Confirmed, inferred, optional, and unknown activities. One material question. Project meeting coordination is not re-asked as executive diary management. An executive's own diary may still be asked once about agendas or papers.
- Role classification completed against the approved purpose rules, including the cases the audit still marks partial (matrix R23).
- Assessment of process ownership, autonomy, process improvement, and AI capability, recorded as evidence. Any new scoring rule needs its own approval (D-O08). AI savings are not subtracted.
- A record shape that can hold several responsibility groups and several role requirements at once (matrix R32). Later answers must not erase an earlier group.
- Tests for the media-agency exchange, the executive diary, recurring operations, a genuine blend, and a case with two distinct groups that must both survive.
- This specification, the audit matrix, the decision log, and the handover kept current.

**Dependencies:**

- Approved grouping approach (D-A14).
- Approved purpose rules (D-A10, D-A11).
- Strategic scope for multiple groups (D-A19). No staffing arithmetic is included.
- Existing approved benchmarks stay as they are (D-A06, D-A08).

**Completion criteria:**

- The live question path and the completion rule use the same material-unknown test. Keyword drivers no longer bypass it.
- A project-coordination brief is not asked “beyond arranging” after follow-up is already established. An executive diary whose agendas are unknown can still be asked once.
- Two substantial groups remain on the record and on the result. The result does not force them into one primary role and does not state a number of people.
- A straightforward one-person brief is not given an organisational questionnaire.
- Process ownership, autonomy, process improvement, and AI capability are either recorded with a labelled assumption or asked once when the answer could change seniority, role, configuration, or confidence.
- Local tests, typecheck, and production build pass. The deployed function is verified separately before the phase is called complete in production.

**Not in this phase:** new minute rates, headcount, prices, PDF, email.

## Phase 2 — Design Tegemea's staffing assessment methodology

**Status:** Not started. Blocked on Phase 1's ability to represent multiple responsibility groups, and on explicit approval of the written methodology.

**Outcome:** A written methodology Tegemea can approve before any further calculation is coded. It covers one position and a multi-person configuration.

**Deliverables:**

- How a responsibility group becomes workload, using only approved evidence. Where no benchmark exists, how uncertainty is shown without an invented number.
- Organisational capacity: existing staff, structure, concurrent work, and what capacity is actually free.
- Coverage and response time, distinct from active hours, including continuity and absence.
- Skills and autonomy, and when those change seniority rather than the number of people.
- When several positions in one role family are indicated, and when a multidisciplinary team is indicated. When a blended remit can sit with one person. When it cannot.
- Embedded support and Tegemea-managed support as arrangements, not as a default sale.
- Phased recommendations for growth: what is needed now, and what would change the recommendation later.
- AI-enabled efficiency as an opportunity with uncertainty, not as guaranteed hours saved.
- How a simple individual brief stays short.
- Acceptance scenarios, including A09, A10, A11, A20, and A21, written as expected outcomes rather than as code.

**Dependencies:**

- Phase 1 representation of groups and roles.
- Business approval of this document before Phase 3.
- Open decisions that the methodology must not silently close: price schedule (D-O02), holiday-cover limits (D-O03), new benchmarks (D-O06), and the staffing formula itself (D-O07).

**Completion criteria:**

- The methodology is approved in the decision log.
- It states, for each factor, whether it changes role, seniority, hours, coverage, or the number and mix of positions.
- It contains no unapproved rate and no unapproved price.
- It says how the recommendation stays proportionate and how it avoids inflating headcount or fees.

## Phase 3 — Implement the staffing assessment engine

**Status:** Not started.

**Outcome:** The approved methodology runs in deterministic code. The model does not invent the configuration.

**Deliverables:**

- A staffing result: positions, families, responsibility groups, seniority, coverage, assumptions, and phased change. Requested, assessed, and agreed hours stay separate.
- Individual placement and multi-person configuration from the same engine.
- Existing approved benchmarks reused under their current conditions. New benchmarks only if Phase 2 approved them.
- Tests for one person, a blend that remains one position, a blend that does not, several people in one family, a multidisciplinary team, and a simple brief that never enters the organisational questions.
- The results page shows the configuration without a price and without a claim that the weekly range is complete when it is not.

**Dependencies:**

- Phase 2 approval (D-O07).
- Phase 1 record shape.
- No coding of D-O02 prices in this phase unless a separate approval says the commercial layer ships with the engine. The default is that prices wait for Phase 4.

**Completion criteria:**

- Every tested configuration is traceable to a rule in the approved methodology.
- Unbenchmarked work stays unquantified.
- The engine does not recommend an extra person solely because two scores are both high, or because a fee would be higher.
- Local tests, typecheck, and build pass. Deployed-function verification is recorded in the handover before production is claimed.

## Phase 4 — Commercial recommendations and reporting

**Status:** Not started. A partial on-screen recommendation already exists from Phase 1 work (matrix R19). That page does not complete this phase.

**Outcome:** The visitor receives an advisory recommendation for an individual placement or a multidisciplinary team, including a price only where the approved schedule says one is appropriate. A free PDF can follow, with consent. It is not a finished job description.

**Deliverables:**

- Comparison of outsourcing, employment, and temp-to-perm where material, without an automatic threshold outcome. Qualitative trade-offs, continuity, management burden, and flexibility.
- Client-managed versus Tegemea-managed arrangements.
- Holiday-cover wording that matches the confirmed policy, including any approved limit on five-hour cover.
- Price, excluding VAT, only from the confirmed schedule, for a viable outsourced arrangement. Team prices only from an approved team rule, not from multiplying a single tier.
- Salaries, employer on-costs, and recruitment fees kept distinct from Tegemea's charge, and only where a confirmed illustration is approved.
- Process-improvement notes with uncertainty.
- PDF and email with separate marketing consent and a privacy notice.
- Invitation to discuss. No mandatory sales step.

**Dependencies:**

- Phase 3 configuration, so the commercial layer has something accurate to price or compare.
- D-O02 price schedule confirmed.
- D-O03 holiday-cover limits confirmed.
- D-O04 privacy and consent approved before email or report storage.

**Completion criteria:**

- A visitor who asks about cost receives the approved figure or a clear statement that the price is not shown. The assessment state is unchanged.
- No invented recruitment fee.
- Individual and team recommendations can both be rendered.
- The PDF is a summary, not a job advertisement.

## Phase 5 — Security and production readiness

**Status:** Partial controls exist in source (matrix R16, R29, R30). Not complete. May run in parallel. Must finish before launch.

**Outcome:** The server can trust the assessment state, misuse does not drive the model or the record, and spend can be limited across function instances.

**Deliverables:**

- Separate verification that the deployed Netlify function matches the release under test.
- Input handling approved from D-O01, or a revised design that is approved: business language kept, instructions separated, confusion not counted as misuse, counters not taken from the client.
- Authoritative state. The proposed default is reconstruction from the transcript through the existing parsers. A database, Netlify Blobs, or signed state needs its own approval.
- Request size, request rate, concurrency, and API spend controls that survive a cold start, plus alerts.
- Privacy disclosure aligned with what is actually stored.
- A live failure check for timeout and rate limit (scenario A15), distinct from the mocked unit test.
- No claim that the local gate catches every prompt injection.

**Dependencies:**

- Approval of D-O01 and D-O05. Phase 1 does not need to wait for this, and launch does.

**Completion criteria:**

- A forged client record and a forged rejection counter do not change the outcome.
- A rejected message does not call the model and does not add responsibilities.
- The spend control is demonstrated across two function instances, or the limit of the chosen control is stated honestly.
- The deployed function hash or deploy identifier is recorded in the handover.

## Phase 6 — Pilot and launch

**Status:** Not started as a controlled pilot. The assessment URL is already public. Treat that as an early deployment, not as a launch.

**Outcome:** A small number of real assessments are reviewed against the specification, and the product is then offered as ready.

**Deliverables:**

- Pilot script covering A01, A12, A17, A18, A19, A20, and, if Phase 3 has shipped, A21.
- A record of where the pilot disagreed with the methodology, and the decision that followed.
- Production checks: function deploy verified, Phase 5 complete, prices only if Phase 4 has shipped.
- Support notes for Tegemea reviewers: what the assessment decides, and what is still an assumption.
- Rollback path for a bad function release.

**Dependencies:**

- Phase 1 complete for a conversation pilot that does not sell a configuration.
- Phases 2 and 3 complete before a pilot of staffing recommendations.
- Phase 4 complete before a pilot that shows prices or a PDF.
- Phase 5 complete before public launch.

**Completion criteria:**

- Pilot findings are either fixed or accepted in the decision log.
- The handover names the launched commit, the function deploy, and the remaining known limits.
- Launch does not proceed with unverified function code or with in-memory spend limits described as a global cap.

## Sequence

```text
Phase 1 intelligence and multi-group representation
        ↓
Phase 2 methodology approved
        ↓
Phase 3 staffing engine
        ↓
Phase 4 commercial recommendations and PDF
        ↓
Phase 6 pilot and launch

Phase 5 security  ──────── runs in parallel ──────── must finish before Phase 6 launch
```

## Immediate priorities inside Phase 1

After this documentation, in order:

1. Responsibility grouping and material question selection.
2. Completion of role classification rules.
3. Assessment of process ownership, autonomy, process improvement, and AI capability.

Each of those must leave room for more than one responsibility group. None of them adds a benchmark, a headcount, or a price.
