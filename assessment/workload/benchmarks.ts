/** Approved anchors. A row applies only when its conditions match. These are not rates to extend. */

export const INBOX_BAND = { lowMinutes: 60, highMinutes: 90, minMessages: 80, maxMessages: 150 } as const;

/** The share of messages needing action that the inbox band assumes, as a percentage. */
export const ACTIONABLE_SHARE = 40;

/** One meeting with about 12 people in the same organisation. Not 12 bookings. */
export const LARGE_INTERNAL_MEETING = { people: 12, lowMinutes: 15, highMinutes: 20 } as const;

export const SIMPLE_EXTERNAL_MINUTES = { low: 5, high: 10 } as const;

/** One meeting with four senior executives from different organisations. */
export const FOUR_EXECUTIVE_MEETING = { people: 4, lowMinutes: 20, highMinutes: 30 } as const;

/** One meeting with about 12 people from different organisations. No lower figure was agreed. */
export const LARGE_EXTERNAL_MEETING = { people: 12, highMinutes: 60 } as const;

/** Manual full notes: attendance plus 1.5 times the meeting length. */
export const MINUTES_DRAFTING_MULTIPLIER = 1.5;

/** Newly agreed document bands. Revisions and approvals are already inside the range. */
export const DOCUMENT_MINUTES = {
  simple: [10, 20],
  standard: [20, 45],
  complex: [45, 90],
  substantial: [120, 240],
} as const;

export type DocumentClass = keyof typeof DOCUMENT_MINUTES;
