import { describe, expect, it } from 'vitest';
import { applyModelTurn, blankModelTurn } from '../applyTurn';
import { recommendRole } from '../role/recommend';
import { createEmptyRecord, type AssessmentRecord } from '../types';

function after(...texts: string[]): AssessmentRecord {
  let record = createEmptyRecord();
  let asked: string[] = [];
  for (const text of texts) {
    const applied = applyModelTurn(record, text, blankModelTurn('Thank you.'), asked, '');
    record = applied.record;
    asked = applied.asked;
  }
  return record;
}

const reading = (...texts: string[]) => after(...texts).workload.assessment;
const part = (id: string, ...texts: string[]) => reading(...texts)?.components.find((item) => item.id === id);

describe('meeting allowances apply to a meeting, not to the people in it', () => {
  it.each([
    ['Please arrange one internal meeting a week with about 12 senior stakeholders.', 15, 20],
    ['They would schedule a weekly internal meeting for 12 people.', 15, 20],
    ['They would arrange a 12-person internal meeting every week.', 15, 20],
    ['They would arrange one meeting a week with 4 external executives.', 20, 30],
    ['They would arrange two internal meetings a week with 12 people in each.', 30, 40],
  ])('%s', (text, lowMinutes, highMinutes) => {
    expect(part('group-meeting', text)).toMatchObject({ status: 'benchmark', lowMinutes, highMinutes, period: 'week' });
  });

  it('can complete a brief made up of one such meeting', () => {
    expect(reading('Please arrange one internal meeting a week with about 12 senior stakeholders.')?.complete).toBe(true);
  });

  it('gives an upper limit only for 12 external people, and keeps it outside the total', () => {
    const text = 'Please arrange one meeting a week with 12 stakeholders from different organisations.';
    expect(part('group-meeting', text)).toMatchObject({ status: 'provisional', lowMinutes: null, highMinutes: 60 });
    expect(reading(text)?.complete).toBe(false);
    expect(reading(text)?.subtotalHighMinutes).toBeNull();
    expect(reading(text)?.summary).toMatch(/up to about 1 hour a week/i);
  });

  it('does not price 12 separate internal meetings', () => {
    const result = reading('They would arrange about 12 internal meetings a week.');
    expect(result?.components.every((item) => item.lowMinutes == null)).toBe(true);
    expect(result?.complete).toBe(false);
  });

  it('does not read people or hours as a number of meetings', () => {
    for (const text of ['Please arrange a meeting with 12 to 15 people.', 'We have a weekly 2 hour board meeting to arrange.']) {
      expect(after(text).workload.evidence.map((note) => note.text).join(' ')).not.toMatch(/about \d+(–\d+)? meetings/i);
    }
  });

  it('does not assume every director is in every meeting', () => {
    expect(part('group-meeting', 'They would arrange 20 external meetings a week with 4 directors.')).toBeUndefined();
  });
});

describe('a count keeps the period it was given in', () => {
  const meetings = (period: string) => `They would arrange 20 straightforward external meetings a ${period}.`;

  it('uses only a weekly count as a weekly figure', () => {
    expect(part('scheduling', meetings('week'))).toMatchObject({ lowMinutes: 100, highMinutes: 200, period: 'week' });
    for (const period of ['day', 'month']) {
      const result = reading(meetings(period));
      expect(result?.components.find((item) => item.id === 'scheduling')).toMatchObject({ lowMinutes: 100, highMinutes: 200, period });
      expect(result?.subtotalLowMinutes).toBeNull();
      expect(result?.complete).toBe(false);
      expect(result?.summary).toContain(`a ${period}`);
    }
  });

  it('applies a daily count across the days the visitor stated', () => {
    expect(part('scheduling', meetings('day'), 'About 2 hours a day, 3 days a week.')).toMatchObject({ lowMinutes: 300, highMinutes: 600, period: 'week' });
  });

  it('does not add a count with no timeframe to the week', () => {
    const result = reading('They would arrange 20 straightforward external meetings.');
    expect(result?.complete).toBe(false);
    expect(result?.subtotalLowMinutes).toBeNull();
  });

  it('does not read weekly email volume as daily', () => {
    const days = 'About 2 hours a day, 5 days a week.';
    expect(part('inbox', 'I get 100 emails a week to triage.', days)).toMatchObject({ status: 'unquantified', lowMinutes: null });
    expect(part('inbox', 'I get 100 emails a day to triage.', days)).toMatchObject({ status: 'benchmark', lowMinutes: 300, period: 'week' });
  });

  it('keeps separate periods for separate kinds of work in one sentence', () => {
    const text = 'I get 100 emails a day to triage and 20 straightforward external meetings a week to arrange, for 10 hours a month.';
    expect(part('inbox', text)).toMatchObject({ status: 'benchmark', period: 'day' });
    expect(part('scheduling', text)).toMatchObject({ lowMinutes: 100, period: 'week' });
  });

  it('applies an opening period to everything listed after it', () => {
    const text = 'In a typical week I have 20 external one-to-one meetings to arrange and 4 standard documents to prepare.';
    expect(part('scheduling', text)).toMatchObject({ period: 'week' });
    expect(part('documents', text)).toMatchObject({ lowMinutes: 80, period: 'week' });
  });

  it('reads one-to-one as a kind of meeting, not a number', () => {
    expect(part('scheduling', 'They would arrange 10 external one-to-one client meetings a week.')).toMatchObject({ lowMinutes: 50, highMinutes: 100 });
  });
});

describe('a total is complete only when no named work is missing', () => {
  const days = 'About 2 hours a day, 5 days a week.';

  it('names travel and correspondence that have no approved rate', () => {
    const result = reading('I need my inbox triaged, about 100 emails a day, travel booked and correspondence handled.', days);
    expect(result?.complete).toBe(false);
    expect(result?.subtotalLowMinutes).toBe(300);
    expect(result?.summary).toMatch(/not a complete assessed workload/i);
    expect(result?.summary).toMatch(/travel coordination/i);
    expect(result?.summary).toMatch(/correspondence/i);
  });

  it.each(['process improvement', 'recruitment interviews', 'expenses', 'billing'])('names %s', (work) => {
    const result = reading(`I need inbox triage for 100 emails a day, and help with ${work}.`, days);
    expect(result?.complete).toBe(false);
    expect(result?.summary.toLowerCase()).toContain(work.split(' ')[0]);
  });

  it('can still be complete, and ignores work that was ruled out', () => {
    const result = reading('I need inbox triage for 100 emails a day. I do not need help with expenses.', days);
    expect(result?.complete).toBe(true);
    expect(result?.subtotalHighMinutes).toBe(450);
  });
});

describe('approved rules that could not be reached', () => {
  it('measures a full note as attendance plus 1.5 times the meeting', () => {
    const text = 'They need to attend the meeting and take full minutes at our weekly 2 hour board meeting.';
    expect(part('minutes', text)).toMatchObject({ status: 'benchmark', lowMinutes: 300, highMinutes: 300, period: 'week' });
  });

  it('leaves attendance out when it is not needed', () => {
    const text = 'They do not need to attend. Full minutes from a recording of one 2 hour meeting a week.';
    expect(part('minutes', text)).toMatchObject({ lowMinutes: 180, highMinutes: 180 });
  });

  it('accepts a length given in a later reply', () => {
    expect(part('minutes', 'I need someone to take full minutes.', 'The meeting lasts 2 hours every week.')).toMatchObject({ lowMinutes: 300, period: 'week' });
  });

  it('does not price actions-only notes, unknown lengths or a monthly meeting as a week', () => {
    expect(part('minutes', 'Take minutes at a weekly 2 hour meeting, just the actions afterwards.')?.status).toBe('unquantified');
    expect(part('minutes', 'I need someone to take full minutes.')?.status).toBe('unquantified');
    expect(part('minutes', 'Take full minutes at our monthly 2 hour board meeting.')).toMatchObject({ lowMinutes: 300, period: 'month' });
  });

  it('applies the inbox allowance when about 40% of messages need action', () => {
    expect(part('inbox', 'My inbox gets 100 emails a day and about 40% are actionable.')).toMatchObject({ status: 'benchmark', lowMinutes: 60, highMinutes: 90, period: 'day' });
    expect(part('inbox', 'My inbox gets 100 emails a day and about 40% need a reply.')?.status).toBe('benchmark');
    expect(part('inbox', 'My inbox gets 100 emails a day and about 70% need a reply.')?.status).toBe('provisional');
    expect(part('inbox', 'My inbox gets 100 emails a day and about 10% need a reply.')?.status).toBe('unquantified');
  });
});

describe('blended headline', () => {
  it('names executive and operations work as what it is', () => {
    const result = recommendRole(after('I need my inbox and diary managed, and client onboarding and supplier coordination.'));
    expect(result?.headline).toBe('Executive support and operations coordination in one remit');
  });
});
