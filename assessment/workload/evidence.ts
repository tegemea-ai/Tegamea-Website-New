import { meetingQuantity, withSmallNumbers } from './counts';

/** The period a visitor attached to a quantity. It is never filled with a guess. */
export type StatedPeriod = 'day' | 'week' | 'month';

const PERIOD =
  /(?:\b(?:a|per|each|every)\s+|\/\s*)(?:(?:typical|normal|average|usual|busy|working)\s+)?(day|week|month)\b|\b(daily|weekly|monthly)\b/gi;
const ADVERBS: Record<string, StatedPeriod> = { daily: 'day', weekly: 'week', monthly: 'month' };
/** "10 hours a week" and "5 days a week" describe working time, not how often a count occurs. */
const WORKING_TIME =
  /\b\d+(?:\.\d+)?(?:\s*(?:-|–|—|to)\s*\d+(?:\.\d+)?)?\s*(?:hours?|hrs?|days?)\s*(?:a|per|each|every|\/)\s*(?:day|week|month)\b/gi;

const PEOPLE = 'people|persons?|stakeholders?|executives?|attendees|participants|directors|colleagues|managers|leaders|partners';
const ABOUT = '(?:(?:about|around|approximately|roughly)\\s+)?';

function periodsIn(text: string): Array<{ period: StatedPeriod; index: number }> {
  return [...text.matchAll(PERIOD)].map((match) => ({
    period: (match[1]?.toLowerCase() as StatedPeriod | undefined) ?? ADVERBS[match[2].toLowerCase()],
    index: match.index ?? 0,
  }));
}

/** "In a typical week I have…" frames everything listed after it. */
function openingPeriod(text: string): StatedPeriod | null {
  const match = text.match(/\b(?:in|on|during)\s+(?:a|an|each|every)\s+(?:typical|normal|average|usual|busy|working)\s+(day|week|month)\b/i);
  return (match?.[1].toLowerCase() as StatedPeriod | undefined) ?? null;
}

/** Reads the period that belongs to one noun, so "100 emails a day and 20 meetings a week" keeps both. */
export function periodFor(text: string, noun: string): StatedPeriod | null {
  const parts = withSmallNumbers(text).replace(WORKING_TIME, ' ').split(/[.;!?,\n]|\band\b/i);
  const pattern = new RegExp(`\\b${noun}\\b`, 'i');
  for (const part of parts) {
    const at = part.search(pattern);
    if (at < 0) continue;
    const found = periodsIn(part);
    const chosen = found.find((item) => item.index > at) ?? found.at(-1);
    if (chosen) return chosen.period;
  }
  const framed = openingPeriod(text);
  if (framed) return framed;
  const loose = new Set(parts.filter((part) => !/\d/.test(part)).flatMap((part) => periodsIn(part).map((item) => item.period)));
  return loose.size === 1 ? [...loose][0] : null;
}

function repeatsIn(text: string): number {
  if (/\btwice\b/i.test(text)) return 2;
  const times = text.match(/\b(\d{1,2})\s+times\b/i);
  return times ? Number(times[1]) : 1;
}

export interface GroupMeeting {
  /** Meetings, not people. */
  meetings: number;
  people: number;
  scope: 'internal' | 'external' | 'unknown';
  period: StatedPeriod | null;
  /** What the visitor said apart from this meeting, so its numbers are not read twice. */
  rest: string;
}

/** Reads a meeting described by how many people it brings together. Twelve people in one meeting are not twelve meetings. */
export function groupMeeting(text: string): GroupMeeting | null {
  const clauses = withSmallNumbers(text).split(/(?<=[.;!?,\n])|\band\b/i);
  const patterns = [
    new RegExp(`\\bmeetings?\\b(?:\\s+[a-z]+){0,4}\\s+(?:with|involving|of|for|between|among|including|attended by)\\s+${ABOUT}(\\d{1,3})\\s+(?:[a-z-]+\\s+){0,3}(?:${PEOPLE})\\b`, 'i'),
    /\b(\d{1,3})[- ](?:person|people|stakeholder|executive)\s+(?:[a-z-]+\s+){0,3}meetings?\b/i,
    new RegExp(`\\b(\\d{1,3})\\s+(?:[a-z-]+\\s+){0,3}(?:${PEOPLE})\\s+(?:in|for|at|to|attending|join(?:ing)?)\\s+(?:a|1|the same|our|this)\\s+(?:[a-z-]+\\s+){0,4}meeting\\b`, 'i'),
  ];
  for (const [index, clause] of clauses.entries()) {
    const match = patterns.map((pattern) => clause.match(pattern)).find(Boolean);
    if (!match) continue;
    const plural = /\bmeetings\b/i.test(clause);
    // "20 meetings with 4 directors" does not say that all four are in every meeting.
    if (plural && !/\beach\b(?!\s+(?:day|week|month))/i.test(clause)) continue;
    const people = match[1];
    const withoutPeople = clause.replace(new RegExp(`\\b${people}(?=[- ]+(?:[a-z-]+\\s+){0,3}(?:${PEOPLE}|person)\\b)`, 'i'), ' ');
    const stated = meetingQuantity(withoutPeople);
    if (plural && (!stated || stated.low !== stated.high)) continue;
    const external = /\b(external|different organi[sz]ations|different compan(?:y|ies)|other organi[sz]ations|other companies)\b/i.test(clause);
    const internal = /\b(internal|same organi[sz]ation|same company|in-house|colleagues)\b/i.test(clause);
    return {
      meetings: (stated?.low ?? 1) * repeatsIn(clause),
      people: Number(people),
      scope: external === internal ? 'unknown' : external ? 'external' : 'internal',
      period: periodFor(clause, 'meetings?'),
      rest: clauses.filter((_, other) => other !== index).join(' '),
    };
  }
  return null;
}

export interface MeetingLength {
  hours: number;
  /** Null when several meetings were described without saying how many. */
  meetings: number | null;
  period: StatedPeriod | null;
}

/** Reads how long a meeting lasts. "10 hours a week of meetings" is a weekly total, not a length. */
export function meetingLength(text: string): MeetingLength | null {
  const numbered = withSmallNumbers(text)
    .replace(/\bhalf[- ](?:an[- ])?hour\b/gi, '30 minute')
    .replace(/\b(?:an|1)\s+hour\s+and\s+a\s+half\b/gi, '1.5 hours')
    .replace(/\b(\d+)\s+and\s+a\s+half\s+hours?\b/gi, '$1.5 hours')
    .replace(/\ban\s+hour\b/gi, '1 hour');
  const notRate = '(?!\\s*(?:a|per|each|\\/)\\s*(?:day|week|month)\\b)';
  const before = new RegExp(`\\b(\\d+(?:\\.\\d+)?)[- ]?(hour|hr|minute|min)s?(?:[- ]long)?${notRate}\\s+(?:[a-z-]+\\s+){0,3}meetings?\\b`, 'i');
  const after = new RegExp(`\\bmeetings?\\b(?:\\s+[a-z]+){0,4}\\s+(?:lasts?|lasting|is|are|runs?|takes?|for|of)\\s+${ABOUT}(\\d+(?:\\.\\d+)?)[- ]?(hour|hr|minute|min)s?\\b${notRate}`, 'i');
  for (const clause of numbered.split(/[;!?\n]|\.(?!\d)/)) {
    const match = clause.match(before) ?? clause.match(after);
    if (!match) continue;
    const hours = /^h/i.test(match[2]) ? Number(match[1]) : Number(match[1]) / 60;
    const count = clause.match(/\b(\d{1,2})\s+(?=\d+(?:\.\d+)?[- ]?(?:hour|hr|minute|min))/i) ?? clause.match(/\b(\d{1,2})\s+meetings\b/i);
    const plural = /\bmeetings\b/i.test(clause);
    const meetings = count ? Number(count[1]) : plural ? null : 1;
    return { hours, meetings: meetings == null ? null : meetings * repeatsIn(clause), period: periodFor(clause.replace(/\b\d+(?:\.\d+)?[- ]?(?:hour|hr|minute|min)s?\b/gi, ' '), 'meetings?') };
  }
  return null;
}

/** The stated share of messages that need action, when the visitor gives one. */
export function actionableShare(text: string): { low: number; high: number } | null {
  if (!/\b(action\w*|repl\w*|respon\w*|answer\w*)\b/i.test(text)) return null;
  const match = text.match(/\b(\d{1,3})(?:\s*(?:-|–|—|to)\s*(\d{1,3}))?\s*(?:%|per\s?cent\b)/i);
  if (!match) return null;
  const low = Number(match[1]);
  const high = match[2] ? Number(match[2]) : low;
  return high > 100 || low > high ? null : { low, high };
}

/** Work that visitors name but that has no workload rule or stored duty label of its own. */
const UNMEASURED: Array<[string, RegExp]> = [
  ['Correspondence', /\bcorrespondence\b/i],
  ['Recruitment and interviews', /\brecruit(?:ment|ing)\b(?!\s+(?:agency|agencies|firm|company|business|consultan\w*|admin\w*))|\binterviews?\b/i],
  ['Process improvement', /\bprocess improvements?\b|\b(?:improv\w+|streamlin\w+)\s+(?:[a-z-]+\s+){0,3}(?:process(?:es)?|workflows?|systems?)\b/i],
  ['Billing', /\bbilling\b(?!\s+(?:company|firm|business))/i],
  ['Expenses', /\bexpenses?\b/i],
  ['Reporting', /\breporting\b|\b(?:prepar|produc|writ|compil|draft)\w*\s+(?:[a-z-]+\s+){0,4}reports?\b/i],
  ['Agendas and meeting papers', /\bagendas?\b|\b(?:board|meeting)\s+(?:packs?|papers)\b/i],
  ['Phone calls', /\b(?:answer|handl|tak|screen)\w*\s+(?:[a-z-]+\s+){0,3}(?:phone\s+|telephone\s+)?calls\b/i],
  ['Social media', /\bsocial media\b(?!\s+(?:agency|company|firm|business))/i],
];

export function unmeasuredWork(statements: string[]): string[] {
  return UNMEASURED.filter(([, pattern]) => {
    let named = false;
    for (const clause of statements.flatMap((text) => text.split(/[.;!?,\n]|\bbut\b/i))) {
      if (!pattern.test(clause)) continue;
      named = !/\b(no|not|n't|without|never|no longer|ignore|drop|remove)\b|n['’]t\b/i.test(clause);
    }
    return named;
  }).map(([label]) => label);
}
