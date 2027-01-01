# Claude Code onboarding — Tegemea

**Recorded:** 1 January 2027  
**Purpose:** Safe takeover of the existing repository. This is not approval to rebuild, split, deploy, or change product behaviour.

Read this file first, then `docs/migration/technical-handover.md`.

## 1. What you are taking over

Two products in one repository:

- Public website at `https://tegemea.com/`
- Operational Support Assessment at `https://tegemea.com/assessment`

Application baseline: `main` at `d2c1d73` (17 November 2026).  
Local documentation may be newer than GitHub. On 1 January 2027 the 13 December assessment documents were uncommitted or untracked.

The live assessment was returning HTTP 503 on 1 January 2027. Do not assume a new editor, a new model, or a repository tidy-up will fix that.

## 2. Establish a verified baseline

Do this before any product change.

1. Record `git status`, `git rev-parse HEAD`, and `git log -1`.
2. Confirm whether the working tree still contains uncommitted files under `docs/`. Preserve them. Do not discard them to make the tree clean.
3. Confirm `node_modules` exists. If it does not, ask before installing. The OpenAI SDK needs Node 22 or later.
4. Run `npm test`, `npx tsc --noEmit`, and `npm run build`.
5. Expect 99 passing tests and bundle name `index-8JGemNPK.js` if the application tree is still `d2c1d73`.
6. Record the live homepage script name and whether `POST /.netlify/functions/assessment-turn` still returns 503.
7. Do not treat a matching frontend hash as proof that the deployed function is this commit.

If tests fail on an untouched tree, stop and report. Do not “fix” tests to obtain a green baseline.

## 3. Preserve existing code and tests

- Do not delete `assessment/**/*.test.ts`.
- Do not delete the simulator merely because it is not live. Document it; do not switch the live path to it.
- Do not rewrite `ASSESSMENT_INSTRUCTIONS` during onboarding.
- Do not move files to create `tegemea-website` and `tegemea-web-app` until a split is approved.
- Do not commit, push, or deploy unless the product owner asks.

Regression tests that protect November 2026 fixes are listed in `docs/migration/regression-and-development-history.md`.

## 4. Review the authoritative product specification before implementation

The Master Product Specification is being developed separately in ChatGPT. It is not in this repository.

Until that document is supplied and accepted:

- Use `docs/tegemea-assessment-specification-v1.md` as the current intended assessment requirements, including the working-tree revision if it is present.
- Use `docs/tegemea-decision-log.md` for what is approved.
- Do not invent website requirements. The website has no specification beyond implemented pages and this migration package.
- Do not treat current copy, prices, scores, or prompts as approved merely because they exist.

When the Master Product Specification arrives, compare it with:

- the assessment specification and decision log
- `docs/migration/implemented-rules-inventory.md`
- `docs/migration/website-technical-handover.md`

Write down every difference before changing code.

## 5. Identify intended versus implemented behaviour

Use this order:

1. Accepted Master Product Specification
2. Assessment specification and decision log
3. Implementation inventories in `docs/migration/`
4. Source and tests

Known discrepancy classes:

- Specification requirement not built
- Approved decision not built
- Code constant that is not approved, such as unused benchmark minutes
- Website copy that disagrees with assessment rules, especially prices and holiday cover
- Prompt instruction that deterministic code later overrides

Do not close a discrepancy by editing the specification to match the code.

## 6. Evaluate refactoring or rebuilding only after the baseline

Selective refactoring may later be justified where two mechanisms decide the same thing, for example model questions versus `composeAssistantReply`, or live drivers versus the simulator. A rebuild is not the default.

Any refactor must:

- keep the 99 tests passing, or replace a test only after the intended behaviour is approved
- keep server-side OpenAI calls and the current schema unless a model change is approved
- keep deterministic authority for hours and role thresholds
- leave website behaviour unchanged unless the task is a website task

Do not combine a refactor, a model change, a repository split, and the 503 fix in one change.

## 7. Protect existing functionality

Website workstream:

- Pages, copy, SEO, booking, brand, hidden-page flag
- Do not edit assessment rules as a side effect
- Do not publish recruitment, consulting, or unused testimonials without approval

Assessment workstream:

- Conversation, record, role, workload, recommendation, function
- Do not change `/services` prices as part of an assessment change
- Do not add benchmarks, headcount, or prices without approval

Shared surfaces:

- `Navbar`, `Footer`, `index.html`, homepage assessment preview
- A change here affects both products

Production:

- Diagnose the 503 from dashboards first
- Plan the `gpt-4.1-mini` shutdown on 14 January 2027 as a separate approved change
- Verify the deployed function after any later release

## 8. Suggested first Claude Code session

1. Read this onboarding file and the technical handover.
2. Confirm baseline and dirty documentation state.
3. Ask for the Master Product Specification if it has not been provided.
4. Ask for Netlify and OpenAI diagnostic facts for the 503, without requesting secret values.
5. Do not start Phase 1 grouping, a model swap, or a repository split until those inputs exist and the product owner approves the work.

## 9. Documents to keep current after takeover

After each substantive session, update the assessment handover, audit matrix, and, if a decision changed, the decision log and specification. Keep website changes recorded in the website handover. Keep this migration package aligned if architecture or production status changes.

## 10. Hard stops

Stop and ask if a task would:

- expose or request secret values
- change prompts, models, or assessment rules without approval
- split repositories or change domains
- commit, push, or deploy without approval
- treat implementation as the Master Product Specification
- declare the assessment launched or the 503 resolved without evidence
