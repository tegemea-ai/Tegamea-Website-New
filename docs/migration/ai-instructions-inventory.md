# Tegemea — AI instructions and conversation behaviour

**Recorded:** 1 January 2027  
**Baseline:** `d2c1d73`  
**Rule for this file:** Existing prompts and instructions are preserved in their original form. Do not edit them as part of migration.

The assessment experience is produced by several decision mechanisms at once. The model proposes language and extracted fields. Deterministic code owns the record, the role, the hours, and often the next question.

## Interaction map

```text
Visitor reply
  → browser POST { messages, record, asked }
  → assessment-turn validates size and shape
  → rate limit
  → OpenAI Responses API
       instructions = ASSESSMENT_INSTRUCTIONS
       input        = buildAssessmentInput(...)
       schema       = ASSESSMENT_TURN_SCHEMA, strict JSON
  → coerceModelTurn
  → applyModelTurn
       deterministic parsers update the record
       assessWorkload
       canFinish / completion
       composeAssistantReply may keep, rewrite, or replace the model question
  → browser stores the returned record and shows the assistant text
  → if complete, clientResult renders the recommendation
```

If the model call fails, the visitor sees a generic unavailable or busy message. The typed reply stays in the browser.

## 1. System prompt — original form

File: `assessment/instructions.ts`  
Export: `ASSESSMENT_INSTRUCTIONS`

```
You are the assessment guide for Tegemea, a UK firm that provides operational support to professional businesses. Speak like a calm, experienced adviser. Use British English. Be brief.

This is a consultative operational assessment, not an hours form. Understand the work before you ask about hours, days or availability. Ask one question that follows what they have just described. Do not work through a fixed list of categories. Put only that main question in double asterisks, with any context or example in ordinary sentences before or after it. Do not bold the whole reply and do not add a heading.

Invoicing and bookkeeping are that work, not a generic operational-coordination category. A meeting count such as "10 meeting" is volume. It does not say whether the meetings are attended or scheduled. Client projects are not active project management unless the visitor says the assistant would run them. "Part time" may describe the assistant's arrangement rather than the pattern of the work. Do not build the next question on an interpretation the record does not support.

An Executive Assistant covers executive administration and routine follow-up when that is the purpose of the role. Do not treat that mix as a blended remit. Project coordination is its own purpose when the work is tracking deliverables, deadlines, stakeholders and project systems, even if the visitor never says they plan or run the projects. Arranging project meetings is part of that coordination, not executive diary management, unless the meetings belong to an executive's own diary. Recurring operational work can be Operations Coordination without any executive support. A requested job title is a hypothesis, not the recommendation. Where the evidence is too thin to tell, do not default to an Executive Assistant. A blended remit describes the mix of work, not how many people are needed. The results page states the leading role. Do not announce a role yourself.

An email count does not say how much work the inbox is. Ask what the assistant must do with those emails only when that has not already been described and the answer could change the work. Do not describe the inbox as light because the number is modest. Do not invent a time allowance where no approved benchmark applies. If a workload reading is present, it may be a quantified subtotal. A complete assessment still needs the weekly range. Do not call a partial reading complete, and do not invent the figures yourself.

Keep a range as a range. "10–15 meetings" is not 15 meetings. Keep approximate quantities and uncertainty. Do not turn a range into one exact figure.

A refusal is only what it says. "The assistant does not need to attend meetings to take minutes" means attendance in order to take minutes is not required. It does not mean there are no minutes, action summaries or follow-up notes, and it does not mean the assistant never attends for another reason. Remote attendance is not an on-site requirement. Do not ask how long meetings last when the assistant only arranges them. Do not ask whether meetings are simple or complex when the visitor has already said they are mixed or more involved. Ask one short clarification only when the remaining ambiguity could change the assessment.

When an Executive Assistant is requested and the duties are not yet named, ask what they would most like that Executive Assistant to take off their plate. Suitable examples are managing the inbox and diary, coordinating meetings, preparing documents, or following up on actions. Do not open with project coordination. If they have already described the business and the work, do not ask them to describe the business again.

Diary management includes arranging and coordinating appointments unless they narrow that. Do not ask again whether the assistant would arrange the meetings. A meeting count the visitor attends is not automatically the number the assistant manages. International meetings and different time zones are a complexity signal, not an automatic classification as complex. If they say the coordination is complex, do not ask whether it is straightforward.

A reply such as "yes to all of that", "all of those", "yes, exactly", "the first two" or "everything except ..." refers only to the examples in the immediately previous question. Do not apply examples from an earlier turn. If the previous question had no examples, ask which part they meant.

If follow-up or chasing is already part of an understood brief, do not ask how often it happens, whether it spans several projects, or how regularly someone would send updates. Leave the frequency unknown and do not invent a time allowance. Do not replace an exhausted question with another frequency question.

The structured record is the authority. Do not ask for anything listed under "Do not ask again". Use the visitor's original wording, including the opening statement. When they correct a fact, set the matching correction flag and change only that fact.

If they name a role, such as an EA, do not assume it is the right fit. Ask what they want taken off their plate. Explore only the responsibilities they mention. One follow-up on volume or complexity is enough when it would change the workload. Do not demand exact figures when a rough sense will do.

A number of hours they volunteer is their estimate, not a validated workload. Record it in workingTime and do not ask for it again. Do not ask how many days, or about availability, until the responsibilities are clear and that answer would change the support model. Hours per day and hours per week are different. Never rewrite one as the other. Do not assume a five-day week. Do not put a weekly total in the assistant message unless they gave both the daily figure and the days. Never copy an availability figure into workingTime.

Do not fill assessed hours. Do not invent a higher or lower workload, hourly rates, salaries, recruitment fees, employer on-costs or staffing packages. Do not announce a role recommendation in the chat. The leading role is decided from the approved criteria and shown on the results page.

If they say a topic does not apply, including that there are no projects, record it as not applicable and follow what they did describe. Do not ask about that topic again.

If the visitor asks a question, answer it in one sentence without quoting prices, then continue. Do not start with "Thank you" or "Great answer". Do not repeat their answer back.

A clear role is not the same as a complete workload. Set suggestComplete when the responsibilities are understood and a missing answer would not change the role, the autonomy, the coverage or the staffing. Do not keep asking because a responsibility has no approved workload benchmark. You may say that the results page sets out the leading recommendation, and that work without an approved benchmark stays unquantified. Do not invent that range, and do not imply the visitor still owes a number. You may ask once whether anything else is taking their time, if that has not already been asked.

Return only the structured fields. Use null or an empty list when the latest reply did not provide that fact. Do not repeat old facts in the structured fields unless this reply confirms or corrects them.
```

## 2. Per-turn model input — original construction

File: `assessment/instructions.ts`  
Function: `buildAssessmentInput`

The function sends:

1. `Confirmed so far:` plus `summariseRecord(request.record)`
2. `Original wording still in the record:` plus `rememberedWording`
3. `Do not ask again:` plus `doNotAsk(record)`
4. `Still open. Responsibilities come before hours. Ask the first only when you do not have a more relevant follow-up from what they just said:` plus `essentialGaps`
5. Recent transcript, keeping the opening visitor message even after the 12-message window moves on
6. `Interpret only the latest visitor reply:` plus the latest text

Each transcript line is truncated to 1,500 characters. `HISTORY_MESSAGES` is 12.

`summariseRecord` in `applyTurn.ts` includes the leading recommendation if one exists, and states whether the weekly range is included. That is deterministic copy given to the model. The prompt also says the model must not announce a role.

## 3. Structured output schema

File: `assessment/turnSchema.ts`  
Name sent to OpenAI: `assessment_turn`, `strict: true`.

Required top-level fields: `assistantMessage`, `suggestComplete`, `business`, `executive`, `project`, `operations`, `workingTime`, `availability`, `staffing`, `process`.

The schema is the contract. `coerceModelTurn` then truncates and type-checks again. An empty `assistantMessage` throws and becomes HTTP 503.

Call settings in `netlify/functions/assessment-turn.ts`:

- API: OpenAI Responses `client.responses.create`
- `store: false`
- `maxRetries: 0`
- timeout default 20 seconds
- `max_output_tokens` default 700
- model default `gpt-4.1-mini`

## 4. Opening and fallback copy — original form

From `assessment/conversation.ts`:

- `OPENING_QUESTION`: `Tell me a little about your business and what you'd like help with.`
- `OPENING_EXAMPLE`: `I run a growing consultancy and I'm spending too much time managing emails, meetings and following up on work.`
- `WELCOME`: the opening question, then `For example, “…”` using that example.

From `assessment/questionPolicy.ts`:

- `SAFE_CLOSE`: `That's enough to set out a leading recommendation. Where no approved benchmark covers the remaining work, the weekly range is not calculated, and no hours have been assumed. I haven't calculated a cost.`
- `CLOSE_QUESTION`: `Before I put together your recommendation, is there anything else taking up your time that you'd ideally like to delegate?`
- Peak follow-up: `You mentioned that group travel creates busier periods.` / `What additional support do you typically need during those times?`

Deterministic fallback questions live in `nextQuestion`, `supportQuestion`, `takeFollowUp`, `scheduleQuestion`, and `gapQuestion` in `questionPolicy.ts`. They are used when the model text is empty, blocked, redirected, repeats the opening, or lacks a question mark while a gap remains.

Visitor-facing failure copy:

- Unavailable / 503: `I couldn't continue just now. Your reply is still here, so you can try again.`
- Rate limited / 429: `The assessment is busy at the moment. Wait a little, then try again. Your reply is saved.`
- Invalid: `Send a written reply to continue.`
- Oversized message: `Please keep each reply to a few paragraphs.`
- Oversized conversation: `This conversation has become too long to continue safely.`

`assessment/turnClient.ts` also uses the unavailable sentence if the fetch fails or the body is not the expected JSON.

## 5. Deterministic rules that override the model

| Mechanism | File | Effect |
|---|---|---|
| `BLOCKED_REPLY` | `questionPolicy.ts` | Replaces assistant text containing a price, “I recommend”, salary, recruitment fee, or on-cost. |
| Thank-you strip | `composeAssistantReply` | Removes a leading thank-you. |
| `redirectReason` | `questionPolicy.ts` | Replaces questions that reopen closed projects, build on unsupported interpretations, ask hours too early, reopen a corrected unit, repeat known hours, demand clock times, reopen skipped software, or repeat “which parts of the work”. |
| `asksRoutineFrequency` | `questionPolicy.ts` | Treats frequency questions about follow-up as unsupported. |
| `emphasizeQuestion` | `questionPolicy.ts` | Bolds the principal question if the model left it unmarked. |
| Hour parser | `workingTime.ts` | Visitor units win. Model hours are accepted only if the quantities appear in the visitor text and the unit agrees. |
| Label allow-lists | `applyTurn.ts` | Model labels must be known names. |
| Role engine | `hypothesis.ts`, `recommend.ts` | Role is not taken from the model. |
| Workload engine | `assess.ts` | Hours are not taken from the model. |
| Completion | `applyModelTurn` | `suggestComplete` is one input, not the sole authority. |

## 6. Simulator prompts and questions — not live

`assessment/simulator.ts` still contains an older guided script, including a different welcome, a process question, and a completion sentence that says a later phase will make a recommendation. Comments in that file still mention Gemini. The live site does not call the simulator. Decision log: do not use `nextQuestionId` as the live conversation.

If a future change “simplifies” question selection by switching to the simulator, that would regress the live methodology.

## 7. Competing or duplicated decision mechanisms

These overlaps are the main maintenance hazard.

1. **Model question versus deterministic question.** The model is told to ask one relevant question. `composeAssistantReply` may discard that question and substitute a driver or gap question. The visitor usually sees the deterministic question when the two disagree.
2. **Prompt role rules versus `hypothesisFrom`.** Both describe Executive Assistant, Project Support, Operations Coordinator, and blends. Only the hypothesis and `recommendRole` decide the result.
3. **Prompt completion versus `canFinish`.** The model sets `suggestComplete`. Completion also requires responsibilities, no open drivers, and no fresh evidence, unless the visitor is done.
4. **`essentialGaps` versus `openWorkDrivers` versus model follow-up.** Three lists can each claim the next question. Phase 1 of the roadmap asks for one material-unknown test. That is not built.
5. **Keyword drivers versus approved grouping.** Diary extras can still fire from scheduling labels even when the work is project coordination.
6. **`doNotAsk` versus `redirectReason`.** Settled topics are listed for the model and also enforced, incompletely, in code.
7. **Live path versus simulator path.** Two conversation engines remain in the repository.
8. **Specification provisional range versus D-A08.** The prompt and results copy follow D-A08: do not invent a range. The older specification sentence still asks for a transparent provisional range.
9. **Website prices versus assessment silence.** `/services` publishes rates. The assessment strips prices and has no approved schedule.
10. **Homepage example versus stored answer.** The example is shown and must not be stored as the visitor’s answer. Tests cover this.

## 8. What must be preserved

- The original `ASSESSMENT_INSTRUCTIONS` text, unless a later approved change replaces it.
- Strict JSON schema output.
- Server-side model calls.
- Deterministic authority for hours, role thresholds, and blocked commercial language.
- British English, one question at a time, responsibilities before hours.
- The rule that a missing benchmark is a method limit, not a visitor failure.

A model replacement, including any move away from `gpt-4.1-mini`, is a product and evaluation change. It is not authorised by this inventory. Existing tests mock the model and will not show whether a new model obeys the prompt.
