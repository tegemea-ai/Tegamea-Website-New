import { pictureFrom } from '../role/recommend';
import type { AssessmentRecord, WorkComponent, WorkloadAssessment } from '../types';
import { hypothesisFrom } from '../role/hypothesis';
import {
  ACTIONABLE_SHARE,
  DOCUMENT_MINUTES,
  FOUR_EXECUTIVE_MEETING,
  INBOX_BAND,
  LARGE_EXTERNAL_MEETING,
  LARGE_INTERNAL_MEETING,
  MINUTES_DRAFTING_MULTIPLIER,
  SIMPLE_EXTERNAL_MINUTES,
  type DocumentClass,
} from './benchmarks';
import { formatSpan as formatQuantity, isRange, storedCount } from './counts';
import { unmeasuredWork } from './evidence';

/**
 * Builds a workload reading from stored evidence and approved rules.
 * The model does not supply these figures. A weekly subtotal excludes provisional,
 * variable and unquantified work, and is never described as complete while any material
 * responsibility remains outside it.
 */
export function assessWorkload(record: AssessmentRecord): WorkloadAssessment | null {
  const evidence = (record.workload.evidence ?? []).map((note) => note.text).join(' ');
  const measured = [
    inboxComponent(evidence, record),
    schedulingComponent(evidence, record),
    ...groupMeetingComponents(evidence, record),
    minutesComponent(evidence, record),
    documentComponent(evidence, record),
    booksComponent(record, evidence),
    coordinationComponent(record),
    operationsComponent(record),
    peakComponent(record),
  ].filter((component): component is WorkComponent => component != null);

  const components = [...measured, ...remainingWork(record, measured)];
  if (!components.length) return null;

  const weekly = components.filter((component) => component.status === 'benchmark' && component.period === 'week' && component.lowMinutes != null);
  const subtotalLowMinutes = weekly.length ? weekly.reduce((sum, component) => sum + (component.lowMinutes ?? 0), 0) : null;
  const subtotalHighMinutes = weekly.length ? weekly.reduce((sum, component) => sum + (component.highMinutes ?? 0), 0) : null;
  const materialOpen = components.some((component) => component.status === 'provisional' || component.status === 'unquantified' || component.status === 'variable');
  const notWeekly = components.some((component) => component.status === 'benchmark' && component.period !== 'week');
  const complete = weekly.length > 0 && !materialOpen && !notWeekly;
  const summary = describe(components, subtotalLowMinutes, subtotalHighMinutes, complete);
  return { complete, components, subtotalLowMinutes, subtotalHighMinutes, summary };
}

function inboxComponent(evidence: string, record: AssessmentRecord): WorkComponent | null {
  const named = (record.executive.responsibilities.value ?? []).includes('Inbox management');
  const span = storedCount(evidence, 'emails');
  if (!named && !span) return null;
  if (!span) {
    return component('inbox', 'Inbox management', 'unquantified', null, null, null, 'Inbox work was named. No message count was given, so the 60–90 minute anchor is not applied.');
  }
  if (span.period === 'week' || span.period === 'month') {
    return component(
      'inbox',
      'Inbox management',
      'unquantified',
      null,
      null,
      null,
      `About ${formatQuantity(span)} messages a ${span.period} were described. The approved anchor is for 80–150 messages a day, and there is no approved conversion, so no inbox time is applied.`,
    );
  }
  const whollyInside = span.low >= INBOX_BAND.minMessages && span.high <= INBOX_BAND.maxMessages;
  const whollyOutside = span.high < INBOX_BAND.minMessages || span.low > INBOX_BAND.maxMessages;
  if (!whollyInside) {
    const kept = isRange(span)
      ? `The stated range of ${formatQuantity(span)} messages a day is kept and is not treated as a single count.`
      : `${span.low} messages a day is a single stated count.`;
    const reason = isRange(span) && !whollyOutside
      ? 'It is not wholly inside or outside the approved 80–150 band, so the anchor is not applied.'
      : 'It is outside the approved 80–150 band, so no inbox figure is applied. The number alone does not describe the work.';
    return component('inbox', 'Inbox management', 'unquantified', null, null, null, `${kept} ${reason}`);
  }
  const share = storedShare(evidence);
  if (share && share.high < ACTIONABLE_SHARE) {
    return component(
      'inbox',
      'Inbox management',
      'unquantified',
      null,
      null,
      null,
      `The volume is inside 80–150 messages a day, with about ${formatQuantity(share)}% needing action. The 60–90 minute anchor assumes about 40%, so it is not applied.`,
    );
  }
  const heavier = share ? share.low > ACTIONABLE_SHARE : /more than triage|needs? a reply|same-day reply/i.test(evidence);
  const triage = share != null || /triage/i.test(evidence);
  if (!heavier && !triage) {
    return component(
      'inbox',
      'Inbox management',
      'unquantified',
      null,
      null,
      null,
      'The volume is inside 80–150 messages a day. The 60–90 minute anchor also needs about 40% actionable, which has not been described, so no inbox time is applied.',
    );
  }
  const days = statedDays(record);
  if (heavier) {
    return component(
      'inbox',
      'Inbox management',
      'provisional',
      INBOX_BAND.lowMinutes,
      INBOX_BAND.highMinutes,
      'day',
      'The volume is inside 80–150, but more of it needs a reply than the anchor’s assumption of about 40% actionable. The 60–90 minute band is not treated as confirmed.',
    );
  }
  const note = `60–90 minutes a day from the approved inbox anchor. ${
    share ? 'The visitor gave an actionable share of about 40%.' : 'The actionable share was not described as heavier than about 40%.'
  }${span.period ? '' : ' The count was read as a daily one, because no period was stated.'}`;
  if (days == null) {
    return component('inbox', 'Inbox management', 'benchmark', INBOX_BAND.lowMinutes, INBOX_BAND.highMinutes, 'day', `${note} The number of days was not given, so this stays a daily figure.`);
  }
  return component('inbox', 'Inbox management', 'benchmark', INBOX_BAND.lowMinutes * days, INBOX_BAND.highMinutes * days, 'week', `${note} Applied across the ${days} days they stated.`);
}

function schedulingComponent(evidence: string, record: AssessmentRecord): WorkComponent | null {
  const duties = record.executive.responsibilities.value ?? [];
  const named = duties.some((duty) => /diary|calendar|scheduling|client meeting/i.test(duty));
  const span = storedCount(evidence, 'meetings');
  if (!named && !span) return null;
  // A meeting already read by its size is not listed a second time as general scheduling.
  if (!span && /group meeting:/i.test(evidence) && !duties.some((duty) => /diary|calendar/i.test(duty))) return null;
  if (!span) {
    return component('scheduling', 'Diary and meeting scheduling', 'unquantified', null, null, null, 'Diary management and client meetings are one area. No meeting count was given, so no scheduling figure is applied.');
  }
  const meetings = formatQuantity(span);
  if (pictureFrom(record).meetingNature === 'attend') {
    return component(
      'attendance',
      'Meeting attendance',
      'unquantified',
      null,
      null,
      null,
      `${meetings} meetings are attended. ${isRange(span) ? 'The range is kept.' : 'This is a single stated count.'} No approved attendance rate applies, and the scheduling anchors are not used.`,
    );
  }
  const external = /external/i.test(evidence);
  const internal = /internal/i.test(evidence);
  const simple = /straightforward|one-to-one|simple external/i.test(evidence);
  const complex = /several people|no calendar|complex|more involved/i.test(evidence);
  if (external && simple && !complex) {
    const counted = isRange(span)
      ? `${meetings} straightforward external meetings. The range is kept: ${span.low} at 5 minutes through ${span.high} at 10 minutes.`
      : `${meetings} straightforward external meetings, at the approved 5–10 minutes each. This is a single stated count.`;
    return periodic(
      'scheduling',
      'Diary and meeting scheduling',
      span.low * SIMPLE_EXTERNAL_MINUTES.low,
      span.high * SIMPLE_EXTERNAL_MINUTES.high,
      span.period,
      statedDays(record),
      `${counted} Diary management and client meetings are counted once.`,
    );
  }
  if (!external && !internal) {
    return component('scheduling', 'Diary and meeting scheduling', 'unquantified', null, null, null, `About ${meetings} meetings were mentioned. ${isRange(span) ? 'The range is kept and is not a single count.' : 'This is a single stated count.'} Internal and external coordination use different approved figures, so neither is applied yet.`);
  }
  return component(
    'scheduling',
    'Diary and meeting scheduling',
    'unquantified',
    null,
    null,
    null,
    `About ${meetings} meetings were described. ${isRange(span) ? 'The range is kept and is not a single count.' : 'This is a single stated count.'} The description does not match one approved scenario, so no figure is applied.`,
  );
}

/** One meeting that brings several people together. The allowance is for the meeting, and is not multiplied by the people in it. */
function groupMeetingComponents(evidence: string, record: AssessmentRecord): WorkComponent[] {
  const label = 'Group meeting coordination';
  const found = [...evidence.matchAll(/group meeting: about (\d+) meetings(?: a (day|week|month))?, (\d+) (?:(internal|external) )?people in each/gi)];
  return found.map((match) => {
    const meetings = Number(match[1]);
    const period = (match[2]?.toLowerCase() ?? null) as WorkComponent['period'];
    const people = Number(match[3]);
    const scope = match[4]?.toLowerCase();
    const described = `${meetings === 1 ? 'One meeting' : `${meetings} meetings`} with ${people} ${scope ? `${scope} ` : ''}people${meetings === 1 ? '' : ' in each'}.`;
    if (pictureFrom(record).meetingNature === 'attend') {
      return component('group-meeting', label, 'unquantified', null, null, null, `${described} It is attended rather than arranged, so no coordination figure is applied.`);
    }
    const apply = (low: number, high: number) =>
      periodic(
        'group-meeting',
        label,
        low * meetings,
        high * meetings,
        period,
        statedDays(record),
        `${described} ${low}–${high} minutes for each meeting, from the approved allowance. It is not multiplied by the number of people.`,
      );
    if (scope === 'internal' && people === LARGE_INTERNAL_MEETING.people) return apply(LARGE_INTERNAL_MEETING.lowMinutes, LARGE_INTERNAL_MEETING.highMinutes);
    if (scope === 'external' && people === FOUR_EXECUTIVE_MEETING.people) return apply(FOUR_EXECUTIVE_MEETING.lowMinutes, FOUR_EXECUTIVE_MEETING.highMinutes);
    if (scope === 'external' && people === LARGE_EXTERNAL_MEETING.people) {
      return component(
        'group-meeting',
        label,
        'provisional',
        null,
        LARGE_EXTERNAL_MEETING.highMinutes * meetings,
        period,
        `${described} Up to about ${LARGE_EXTERNAL_MEETING.highMinutes} minutes for each meeting. No lower figure has been agreed, so it is kept outside the subtotal.`,
      );
    }
    return component('group-meeting', label, 'unquantified', null, null, null, `${described} This does not match an approved meeting size and type, so no figure is applied.`);
  });
}

function minutesComponent(evidence: string, record: AssessmentRecord): WorkComponent | null {
  const named = (record.executive.responsibilities.value ?? []).includes('Meeting minutes');
  const described = /minutes described/i.test(evidence);
  if (!named && !described) return null;
  if (!described && /minute preparation is not required/i.test(evidence)) return null;
  if (!/minutes described: full note/i.test(evidence)) {
    const note = /actions afterwards/i.test(evidence)
      ? 'Actions-only notes have no approved minute rate. The 1.5× drafting rule is not applied.'
      : 'Minutes were mentioned without saying that a full note is needed, so the drafting rule is not applied.';
    return component('minutes', 'Meeting minutes', 'unquantified', null, null, null, note);
  }
  const length = '(\\d+(?:\\.\\d+)?) hour';
  const often = '(?:, (\\d+) times a (day|week|month))?';
  const own = evidence.match(new RegExp(`full note for a ${length} meeting${often}`, 'i'));
  const separate = [...evidence.matchAll(new RegExp(`meeting length stated: ${length}s${often}`, 'gi'))];
  // A length given elsewhere is used only when there is one it could be.
  const found = own ?? (separate.length === 1 ? separate[0] : null);
  if (!found) {
    return component('minutes', 'Meeting minutes', 'unquantified', null, null, null, 'A full note was described without a meeting length, so the drafting rule is not applied.');
  }
  const duration = Number(found[1]) * 60;
  const attended = !/the assistant does not attend the meetings|attendance in order to take minutes is not required/i.test(evidence);
  const each = duration * MINUTES_DRAFTING_MULTIPLIER + (attended ? duration : 0);
  const total = each * (found[2] ? Number(found[2]) : 1);
  return periodic(
    'minutes',
    'Meeting minutes',
    total,
    total,
    (found[3]?.toLowerCase() ?? null) as WorkComponent['period'],
    statedDays(record),
    `${attended ? 'Attendance plus 1.5× the meeting length' : '1.5× the meeting length, without attendance,'} for a full note drafted by hand. AI assistance is not subtracted.`,
  );
}

function documentComponent(evidence: string, record: AssessmentRecord): WorkComponent | null {
  const named = (record.executive.responsibilities.value ?? []).includes('Document preparation');
  const prepared = evidence.match(/about (\d+) (simple|standard|complex|substantial) documents(?: a (day|week|month))?/i);
  if (!named && !prepared) return null;
  if (!prepared) {
    return component('documents', 'Document preparation', 'unquantified', null, null, null, 'Document preparation was named. No class and count were given, so none of the 10–20, 20–45, 45–90 or 2–4 hour bands is applied.');
  }
  const count = Number(prepared[1]);
  const kind = prepared[2].toLowerCase() as DocumentClass;
  const [low, high] = DOCUMENT_MINUTES[kind];
  return periodic(
    'documents',
    'Document preparation',
    count * low,
    count * high,
    (prepared[3]?.toLowerCase() ?? null) as WorkComponent['period'],
    statedDays(record),
    `${count} ${kind} documents at ${low}–${high} minutes each, including normal revisions and approvals.`,
  );
}

function booksComponent(record: AssessmentRecord, evidence: string): WorkComponent | null {
  const notes = record.operations.notes.value ?? [];
  if (!notes.some((note) => /invoic|bookkeep/i.test(note))) return null;
  if (/invoice volume mentioned/i.test(evidence)) {
    return component('books', 'Invoicing and bookkeeping', 'unquantified', null, null, null, 'An invoice count was given. There is no approved minute rate for invoicing, so it is not converted into hours.');
  }
  return component('books', 'Invoicing and bookkeeping', 'unquantified', null, null, null, 'Invoicing or bookkeeping was named. There is no approved minute rate, so it stays outside any subtotal.');
}

function coordinationComponent(record: AssessmentRecord): WorkComponent | null {
  if ((record.project.status ?? 'unknown') === 'not_applicable') {
    return component('coordination', 'Project support', 'immaterial', null, null, null, 'Project support was described as not applicable.');
  }
  const notes = record.project.notes.value ?? [];
  // "A meeting with 12 stakeholders" names the meeting, which is already read by its size.
  const inMeeting = (record.workload.evidence ?? []).some((note) => /^group meeting:/i.test(note.text));
  if (!notes.some((note) => note !== 'None' && !(inMeeting && note === 'Stakeholder coordination'))) return null;
  return component('coordination', 'Project support and chasing', 'unquantified', null, null, null, 'Coordination was named. There is no blanket multiplier, so no hours are added.');
}

function operationsComponent(record: AssessmentRecord): WorkComponent | null {
  const notes = (record.operations.notes.value ?? []).filter((note) => !/invoic|bookkeep/i.test(note));
  if (!notes.length) return null;
  return component('operations', 'Operational coordination', 'unquantified', null, null, null, `${notes.join(', ')} was named. There is no approved rate for this operational work.`);
}

function peakComponent(record: AssessmentRecord): WorkComponent | null {
  if (!record.workload.peak.value) return null;
  return component('peak', 'Seasonal peak', 'variable', null, null, null, `${record.workload.peak.value} This is kept beside the normal week and is not added into the subtotal.`);
}

/** The days a visitor stated. A five-day week is never assumed. */
function statedDays(record: AssessmentRecord): number | null {
  const time = record.workload.activeTime.value;
  return time?.unit === 'day' ? time.daysPerWeek : null;
}

function storedShare(evidence: string): { low: number; high: number } | null {
  const match = evidence.match(/actionable share stated: about (\d+)(?:–(\d+))?%/i);
  return match ? { low: Number(match[1]), high: Number(match[2] ?? match[1]) } : null;
}

/** Keeps a figure in the period it was stated in. Only a weekly figure, or a daily one with stated days, can join the weekly subtotal. */
function periodic(
  id: string,
  label: string,
  low: number,
  high: number,
  period: WorkComponent['period'],
  days: number | null,
  note: string,
): WorkComponent {
  if (period === 'day' && days != null) return component(id, label, 'benchmark', low * days, high * days, 'week', `${note} Applied across the ${days} days they stated.`);
  const outside =
    period === 'week'
      ? ''
      : period === 'day'
        ? ' The number of days was not given, so this stays a daily figure.'
        : period === 'month'
          ? ' There is no approved monthly conversion, so this stays a monthly figure.'
          : ' The timeframe was not stated, so this is not added into a weekly subtotal.';
  return component(id, label, 'benchmark', low, high, period, `${note}${outside}`);
}

/** Every duty the visitor named appears in the reading. Without this, work that has no rule would vanish from a "complete" total. */
function remainingWork(record: AssessmentRecord, measured: WorkComponent[]): WorkComponent[] {
  const has = (id: string) => measured.some((item) => item.id === id);
  const outside = (id: string, label: string) =>
    component(id, label, 'unquantified', null, null, null, `${label} was named. There is no approved rate for it, so it stays outside any subtotal.`);
  const duties = record.executive.responsibilities.value ?? [];
  const lines = hypothesisFrom(record).responsibilities;
  const items: WorkComponent[] = [];
  if (duties.includes('Travel coordination')) items.push(outside('travel', 'Travel coordination'));
  if (duties.includes('Sending documents')) items.push(outside('sending-documents', 'Sending documents'));
  if (!has('coordination') && lines.some((line) => /follow-up|^about .+ (?:accounts?|projects?)$|^tracking|^monitoring|^coordinating/i.test(line))) {
    items.push(outside('coordination', 'Project support and chasing'));
  }
  if (!has('operations') && lines.includes('Recurring operational workflows')) items.push(outside('operations', 'Operational coordination'));
  for (const label of unmeasuredWork((record.statements ?? []).map((statement) => statement.text))) {
    items.push(outside(label.toLowerCase().replace(/[^a-z]+/g, '-'), label));
  }
  return items;
}

function component(
  id: string,
  label: string,
  status: WorkComponent['status'],
  lowMinutes: number | null,
  highMinutes: number | null,
  period: WorkComponent['period'],
  note: string,
): WorkComponent {
  return { id, label, status, lowMinutes, highMinutes, period, note };
}

function describe(components: WorkComponent[], low: number | null, high: number | null, complete: boolean): string {
  const outside = components.filter((item) => item.status !== 'benchmark' && item.status !== 'immaterial').map((item) => item.label);
  const separate = components
    .filter((item) => item.status === 'benchmark' && item.period !== 'week' && item.lowMinutes != null && item.highMinutes != null)
    .map((item) => `${item.label}, ${formatSpan(item.lowMinutes ?? 0, item.highMinutes ?? 0)}${item.period ? ` a ${item.period}` : ' with no timeframe stated'}`);
  const capped = components
    .filter((item) => item.status === 'provisional' && item.lowMinutes == null && item.highMinutes != null)
    .map((item) => `${item.label}, up to about ${formatMinutes(item.highMinutes ?? 0)}${item.period ? ` a ${item.period}` : ''}`);
  const anchored = components.filter((item) => item.status === 'benchmark' && item.period === 'week').map((item) => item.label);
  if (complete && low != null && high != null) {
    return `Assessed workload: ${formatSpan(low, high)} a week, from ${anchored.join(', ')}.`;
  }
  const parts: string[] = [];
  if (low != null && high != null) parts.push(`Quantified subtotal: ${formatSpan(low, high)} a week from ${anchored.join(', ')}. This is not a complete assessed workload.`);
  else parts.push('No complete weekly workload is available. This is not a complete assessed workload.');
  if (separate.length) parts.push(`Measured, but not in a weekly figure: ${separate.join('; ')}.`);
  if (capped.length) parts.push(`Provisional: ${capped.join('; ')}.`);
  if (outside.length) parts.push(`Still outside any complete total: ${unique(outside).join(', ')}.`);
  return parts.join(' ');
}

function formatSpan(lowMinutes: number, highMinutes: number): string {
  const low = formatMinutes(lowMinutes);
  const high = formatMinutes(highMinutes);
  return low === high ? low : `${low}–${high}`;
}

function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${Math.round(minutes)} minutes`;
  const hours = Math.round((minutes / 60) * 2) / 2;
  return Number.isInteger(hours) ? `${hours} ${hours === 1 ? 'hour' : 'hours'}` : `${hours} hours`;
}

function unique(values: string[]): string[] {
  return [...new Set(values)];
}
