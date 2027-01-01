# Tegemea — Known issues, production incident, and technical debt

**Recorded:** 1 January 2027  
**Baseline:** `d2c1d73`  
**Related:** `docs/tegemea-requirements-audit-matrix.md`, `docs/tegemea-development-roadmap.md`, `docs/migration/website-technical-handover.md`

This file separates implemented behaviour, confirmed defects, hypotheses, and requirements that are not yet approved to build.

## 1. Current production incident — assessment-turn 503

### Incident statement

The live assessment at `https://tegemea.com/assessment` fails to continue after a valid visitor reply. The page shows:

`I couldn't continue just now. Your reply is still here, so you can try again.`

The incident was investigated on 27 December 2026. It was still present on 1 January 2027.

Changing the development environment from Cursor to Claude Code will not resolve this.

### Confirmed findings

From the 27 December 2026 investigation, transcript [Tegemea assessment 503 error](19d8eaaf-5728-426c-b117-b3f1465f51d9):

- The assessment page loads. The frontend bundle was `assets/index-8JGemNPK.js`, matching `d2c1d73`.
- The example input `I run a design agency and have been thinking about getting a virtual assistant.` is valid. Local parse, mock apply, and mock handler all succeeded.
- The live function is running. `GET` returns 405. Invalid JSON returns 400. Empty text returns 413. Those messages match current source.
- The logged line `assessment-turn failed { status: 503 }` is written only by the catch path in `netlify/functions/assessment-turn.ts`, after validation and after the API-key presence check.
- A missing key also returns 503, but does **not** write that log line.
- `classifyFailure` keeps HTTP 429 as 429. Every other failure becomes 503 and the same visitor sentence. OpenAI 401, 404, 400, 500, timeout, incomplete output, empty output, and JSON parse errors are therefore indistinguishable in current logs.
- The 503 in Netlify logs is the status **this function returned**, not a raw Netlify HTML error page.
- Durations of 69 ms and 85 ms on 27 December are too short for a successful structured `gpt-4.1-mini` completion.
- Netlify credits and the then-current OpenAI spend figure did not identify the failing request.
- OpenAI billing exhaustion is documented as 429. The live UI showed the 503 unavailable message, so billing 429 was a weaker fit, not a disproof of every billing problem.
- Local reproduction with a dummy invalid key produced a logged 503. A live OpenAI call with the production key was not possible from the workspace.

From this handover on 1 January 2027:

- Homepage and `/assessment` still serve `assets/index-8JGemNPK.js`.
- `GET /.netlify/functions/assessment-turn` still returns 405 with the current handler message.
- A POST of the same example conversation returned **HTTP 503 in 955 ms**, with the application JSON unavailable body. Request id: `01MB90ZWP1TYKJTHEBP5BHKZP1`.
- Local tests still pass and still mock the model. A green suite does not mean production turns succeed.

### Hypotheses — not confirmed

- The production OpenAI call is failing after the key check: invalid key, wrong project, model access, schema rejection, or another OpenAI error.
- The very short 27 December durations were a warm-instance rejection rather than a completed model answer.
- Production `OPENAI_ASSESSMENT_MODEL` may be unset, in which case source uses `gpt-4.1-mini`. The deployed value was not inspected.
- The deployed function may or may not be exactly `d2c1d73`. Frontend hash match does not prove function identity (D-O10).

### Not the cause, on current evidence

- The example visitor sentence.
- Frontend routing. The page loads and the function returns the application JSON.
- A missing SPA rewrite.
- Treating local unit tests as a live check.

### Outstanding diagnostic actions

Do not paste secret values into chat or tickets.

**Netlify**

1. Functions log for `assessment-turn`, including request `01MB90ZWP1TYKJTHEBP5BHKZP1` and the 27 December timestamps.
2. Confirm, without revealing values, that `OPENAI_API_KEY` is set for Production and readable by Functions.
3. Record whether `OPENAI_ASSESSMENT_MODEL` is set.
4. Record Node runtime and the published deploy identifier.

**OpenAI**

1. Prepaid credit balance.
2. Usage and request logs around the failed timestamps.
3. Whether the Netlify key is active, and which project it belongs to.
4. Any IP allowlist.
5. Whether the project can still call the configured model on `/v1/responses`.
6. The `error.code` from one failed call. `invalid_api_key`, `model_not_found`, and `invalid_json_schema` would each point to a different fix.

**Logging, only after approval**

Current logs discard the original error. A later logging-only change could record stage, original status, OpenAI code/type, request id, model name, and duration, without logging the key or visitor text. That change is not authorised by this handover.

### Safe remediation order

1. Identify the cause from dashboards.
2. If dashboards cannot name the error, approve a logging-only change.
3. Fix the confirmed cause: configuration, key, model access, or a reviewed code patch.
4. Separately, stop mapping every non-429 error to an indistinguishable 503 in logs. Keep a safe visitor message.

Do not replace the model as a first response to the 503. Model replacement is a separate migration, required before 14 January 2027 if production still uses `gpt-4.1-mini`.

## 2. AI model dependency and deprecation

| Item | Status |
|---|---|
| Source default | `gpt-4.1-mini` when `OPENAI_ASSESSMENT_MODEL` is unset |
| API | OpenAI Responses, strict JSON schema |
| SDK | `openai` 7.57.0 |
| Decision log | D-A16 records the default as an implementation fact, not a permanent commercial approval |
| OpenAI model page, checked 1 January 2027 | `gpt-4.1-mini` is marked Deprecated |
| OpenAI deprecation table | Shutdown **14 January 2027**; recommended replacement `gpt-6-luna`; notice date 14 October 2026 |
| Production model actually in use | **Unverified** |

Implications:

- If production uses the default, the assessment has about two weeks from this handover until the model stops accepting requests.
- After shutdown, a `model_not_found` failure would currently surface as the same generic 503.
- `gpt-6-luna` is OpenAI’s listed replacement. It is not an approved Tegemea model. A replacement needs an explicit decision, a live evaluation against the existing tests’ scenarios, and a check that structured output still satisfies `ASSESSMENT_TURN_SCHEMA`.
- Local tests will not detect a model change. They mock the model.
- Claude Code as a development tool is unrelated to the runtime model. The assessment currently calls OpenAI, not Claude.

## 3. Assessment incomplete functionality

From the audit matrix and roadmap. These are existing gaps, not new proposals.

**Approved approach, not built**

- Responsibility grouping and one material question (R27, D-A14). First Phase 1 priority on 13 December 2026. Still unbuilt.
- Record shape for several responsibility groups (R32, D-A19).

**Partial**

- Meeting coordination versus Executive Assistant (R23).
- Adaptive questioning and repeat prevention (R05, R06).
- Coverage questions and mismatch flag (R09).
- Outsourcing versus employment comparison (R13).
- Provenance (R28).
- Input validation (R29).
- Cost control across instances (R30).
- On-screen recommendation (R19).
- Autonomy, ownership, process improvement, AI capability (R33).

**Not implemented**

- Process improvement as a classification (R25).
- Holiday-cover recommendation (R14).
- Pricing from an approved schedule (R15).
- PDF and email (R20).
- Multi-person support (R31).
- Privacy notice for assessment storage.

**Later phases, not current defects of the conversation**

- Staffing methodology (Phase 2, D-O07).
- Staffing engine (Phase 3).
- Commercial recommendations (Phase 4, D-O02, D-O03, D-O04).
- Security completion before launch (Phase 5, D-O01, D-O05, D-O10).

The 13 December handover listed three next actions: grouping, remaining role-classification cases, and ownership/autonomy/process/AI evidence. None of those application changes were made. The working tree still contains only documentation edits.

## 4. Assessment technical debt and architectural limitations

- Client-submitted record is trusted if the shape matches.
- In-memory rate limits reset on cold start and are not a spend cap.
- Failure logging records only `{ status }`.
- Simulator and live conversation engines both remain.
- `AssessmentRecord` holds one list per family and one two-area blend.
- Hypothesis is recomputed and not stored.
- No privacy notice, retention rule, or consent.
- Tests mock OpenAI.
- `nextQuestionId` can mislead a new developer.
- Function identity in production is still not signed off.

## 5. Website defects and debt

See `docs/migration/website-technical-handover.md`. Highest-impact items:

- Canonical and social URLs point at `tegemea.co.uk`, which is a lander.
- Homepage testimonials are labelled placeholders.
- Privacy and terms links are empty.
- No robots.txt, sitemap, or favicon.
- Website prices, assessment specification prices, and assessment price-stripping disagree.
- `/services` promises holiday cover; the assessment does not state the policy.
- Unused legacy components and older marketing phrases remain in source.
- Tailwind and fonts load from CDNs.
- No website tests.

## 6. Documentation debt

- 13 December assessment documents are not committed.
- No website specification.
- README is incomplete.
- ChatGPT Master Product Specification is not in the repository.
- Decision log rule: a constant in source is not an approval. Website prices in `constants.tsx` must not be treated as the approved assessment schedule.

## 7. Outstanding decisions

Do not close these in code:

- D-O01 input validation and state authority
- D-O02 public price schedule
- D-O03 holiday cover
- D-O04 persistence and privacy
- D-O05 model budget and alerts
- D-O06 further benchmarks
- D-O07 staffing methodology
- D-O08 process improvement and AI scoring
- D-O09 extra role labels
- D-O10 deployed function acceptance
- Runtime model after `gpt-4.1-mini`
- Whether and how to split repositories and domains

## 8. What must not be “fixed” during migration

- Do not rebuild the assessment to make the handover tidy.
- Do not change prompts to suit a new model without approval and evaluation.
- Do not invent hours, prices, or headcount to complete a recommendation.
- Do not treat the 503 as solved because Claude Code can read the repository.
- Do not publish hidden recruitment or consulting pages without a product decision.
- Do not replace placeholder testimonials with the unused named quotes in `constants.tsx` unless those quotes are approved.
