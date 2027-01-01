/** A stated quantity. A single figure has equal ends. A range keeps both ends. */
export interface QuantitySpan {
  low: number;
  high: number;
}

const SMALL: Record<string, string> = {
  one: '1',
  two: '2',
  three: '3',
  four: '4',
  five: '5',
  six: '6',
  seven: '7',
  eight: '8',
  nine: '9',
  ten: '10',
  eleven: '11',
  twelve: '12',
};

/** "One-to-one" describes a meeting. It is not a count, so it is set aside before numbers are read. */
export function withSmallNumbers(text: string): string {
  return text
    .replace(/\b(?:one|1)[- ]to[- ](?:one|1)\b|\b1:1\b/gi, 'individual')
    .replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/gi, (word) => SMALL[word.toLowerCase()] ?? word);
}

export function formatSpan(span: QuantitySpan): string {
  return span.low === span.high ? String(span.low) : `${span.low}–${span.high}`;
}

export function isRange(span: QuantitySpan): boolean {
  return span.low !== span.high;
}

/** Reads "10", "10-15" or "10 to 15" before a noun. The first match wins, so a range is not reduced to its last number. */
export function quantityBefore(text: string, noun: string): QuantitySpan | null {
  const numbered = withSmallNumbers(text);
  const range = numbered.match(new RegExp(`\\b(\\d{1,4})\\s*(?:-|–|—|to)\\s*(\\d{1,4})\\s+${noun}\\b`, 'i'));
  if (range) {
    const first = Number(range[1]);
    const second = Number(range[2]);
    return { low: Math.min(first, second), high: Math.max(first, second) };
  }
  const single = numbered.match(new RegExp(`\\b(\\d{1,4})\\s+${noun}\\b`, 'i'));
  if (!single) return null;
  const value = Number(single[1]);
  return { low: value, high: value };
}

/** A number in front of these belongs to them, as in "2 hour board meeting" or "4 directors". */
const NOT_MEETINGS = 'hours?|hrs?|minutes?|mins?|days?|weeks?|months?|times|people|person|stakeholders?|executives?|directors?|emails?|documents?|projects?|clients|and|or';

/** A meeting quantity. "10–15 meetings" and "10–15 arranged" are both ranges when the message is about meetings. */
export function meetingQuantity(text: string): QuantitySpan | null {
  const direct = quantityBefore(text, 'meetings?');
  if (direct) return direct;
  const numbered = withSmallNumbers(text);
  const words = `(?:(?!(?:${NOT_MEETINGS})\\b)[a-z]+\\s+){1,3}`;
  const loose = numbered.match(new RegExp(`\\b(\\d{1,4})(?:\\s*(?:-|–|—|to)\\s*(\\d{1,4}))?\\s+${words}meetings?\\b`, 'i'));
  if (loose) {
    const first = Number(loose[1]);
    const second = loose[2] ? Number(loose[2]) : first;
    return { low: Math.min(first, second), high: Math.max(first, second) };
  }
  if (!/\bmeetings?\b/i.test(numbered)) return null;
  const range = numbered.match(/\b(\d{1,4})\s*(?:-|–|—|to)\s*(\d{1,4})\b(?!\s+(?:[a-z]+\s+){0,2}(?:hours?|minutes?|people|stakeholders?|executives?|directors|attendees|participants|emails?)\b)/i);
  if (!range || range.index == null) return null;
  const window = numbered.slice(Math.max(0, range.index - 48), range.index + range[0].length + 32);
  if (!/\b(meetings?|arrang\w+|booked|weekly)\b/i.test(window)) return null;
  const first = Number(range[1]);
  const second = Number(range[2]);
  return { low: Math.min(first, second), high: Math.max(first, second) };
}
/** A stored count, with the period the visitor gave. Null means that no period was stated. */
export interface StoredCount extends QuantitySpan {
  period: 'day' | 'week' | 'month' | null;
}

/** Reads a count together with its period. A later note can supply the period for the same count. */
export function storedCount(evidence: string, noun: string): StoredCount | null {
  const span = storedSpan(evidence, noun);
  if (!span) return null;
  const quantity = formatSpan(span);
  const framed = evidence
    .split(/(?<=\.)\s+/)
    .filter((sentence) => !/not confirmed|^group meeting/i.test(sentence))
    .map((sentence) => sentence.match(new RegExp(`about ${quantity} ${noun} (?:a|in a typical) (day|week|month)`, 'i')))
    .find(Boolean);
  return { ...span, period: (framed?.[1].toLowerCase() as StoredCount['period'] | undefined) ?? null };
}

/** Reads a span already stored as "about 10–15 meetings" or "about 12 meetings". A sentence that says the share was not confirmed is not a managed count. */
export function storedSpan(evidence: string, noun: string): QuantitySpan | null {
  const sentences = evidence.split(/(?<=\.)\s+/);
  for (const sentence of sentences) {
    if (/not confirmed|^group meeting/i.test(sentence)) continue;
    const match = sentence.match(new RegExp(`about (\\d+)(?:–(\\d+))? ${noun}`, 'i'));
    if (!match) continue;
    const low = Number(match[1]);
    const high = match[2] ? Number(match[2]) : low;
    return { low, high };
  }
  return null;
}
