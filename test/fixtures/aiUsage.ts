import { AiUsage, normalizeAiUsage } from '@/components/AiUsage/aiUsageApi'

/**
 * Answers of `GET /ai/usage`, which cozy-stack gives as the quota service
 * writes them for `GET /v1/me/usage`: the examples of its OpenAPI description,
 * word for word, so that the tests read what the service sends and not what
 * the app expects.
 */
export interface WireWindow {
  name: string
  state: string
  used_pct: number
  resets_at: string | null
}

export interface WireAnswer {
  user: { id: string; email: string | null }
  as_of: string
  mode: string
  timezone: string
  windows: WireWindow[]
  background: { used_pct: number; state: string; resets_at: string }
  envelope: {
    may_draw: boolean
    drawn_units: number
    member_cap_units: number | null
  } | null
  breakdown: { group: string; units: number; used_pct: number }[]
}

/** What the app makes of an answer of the stack */
export function makeUsage(answer: unknown): AiUsage {
  const usage = normalizeAiUsage(answer)
  if (usage === null) throw new Error('The fixture is not a valid answer')
  return usage
}

/** The flags of a deployment that shows the AI usage */
export const AI_USAGE_FLAGS: Record<string, unknown> = {
  'settings.ai-usage.enabled': true
}

/** A user outside any organization, with an open session */
export const OPEN_SESSION: WireAnswer = {
  user: {
    id: 'uuid:f47ac10b-58cc-4372-a567-0e02b2c3d479',
    email: 'alice@example.org'
  },
  as_of: '2026-12-10T14:00:00Z',
  mode: 'caps',
  timezone: 'Europe/Paris',
  windows: [
    {
      name: 'session',
      state: 'open',
      used_pct: 62.5,
      resets_at: '2026-12-10T17:12:08Z'
    },
    {
      name: 'week',
      state: 'open',
      used_pct: 40.0,
      resets_at: '2026-12-13T23:00:00Z'
    },
    {
      name: 'month',
      state: 'open',
      used_pct: 28.5,
      resets_at: '2026-12-31T23:00:00Z'
    },
    {
      name: 'year',
      state: 'open',
      used_pct: 30.0,
      resets_at: '2027-03-01T23:00:00Z'
    }
  ],
  background: {
    used_pct: 17.0,
    state: 'running',
    resets_at: '2026-12-31T23:00:00Z'
  },
  envelope: null,
  breakdown: [
    { group: 'mail', units: 6668, used_pct: 2.0 },
    { group: 'assistant', units: 16670, used_pct: 5.0 },
    { group: 'scribe', units: 3334, used_pct: 1.0 },
    { group: 'drive_indexing', units: 20004, used_pct: 6.0 },
    { group: 'chat_assistant', units: 40008, used_pct: 12.0 },
    { group: 'background', units: 8335, used_pct: 2.5 }
  ]
}

/**
 * A member of an organization whose own volume of the year is used up, with
 * no session open, drawing on the envelope while the background share is
 * used up
 */
export const DRAWING_ON_THE_ENVELOPE: WireAnswer = {
  user: {
    id: 'uuid:0b3a8f52-1d6e-4c90-8a47-b2e5d1c93f06',
    email: 'bob@example.org'
  },
  as_of: '2026-12-20T09:00:00Z',
  mode: 'caps',
  timezone: 'Europe/Paris',
  windows: [
    { name: 'session', state: 'idle', used_pct: 0, resets_at: null },
    {
      name: 'week',
      state: 'open',
      used_pct: 60.0,
      resets_at: '2026-12-20T23:00:00Z'
    },
    {
      name: 'month',
      state: 'open',
      used_pct: 39.00719856028794,
      resets_at: '2026-12-31T23:00:00Z'
    },
    {
      name: 'year',
      state: 'open',
      used_pct: 100.0,
      resets_at: '2027-03-01T23:00:00Z'
    }
  ],
  background: {
    used_pct: 100.0,
    state: 'stopped',
    resets_at: '2026-12-31T23:00:00Z'
  },
  envelope: { may_draw: true, drawn_units: 120000, member_cap_units: 500000 },
  breakdown: [
    { group: 'mail', units: 33340, used_pct: 10.0 },
    { group: 'assistant', units: 16670, used_pct: 5.0 },
    { group: 'scribe', units: 0, used_pct: 0 },
    { group: 'drive_indexing', units: 133360, used_pct: 40.0 },
    { group: 'chat_assistant', units: 33340, used_pct: 10.0 },
    { group: 'background', units: 33340, used_pct: 10.0 }
  ]
}

/** A user outside any organization whose year is used up */
export const YEAR_USED_UP: WireAnswer = {
  user: {
    id: 'uuid:3c9e5b27-6a4d-4f18-9e02-d7b1a85c4e60',
    email: 'dave@example.org'
  },
  as_of: '2026-12-20T09:00:00Z',
  mode: 'caps',
  timezone: 'Europe/Paris',
  windows: [
    { name: 'session', state: 'idle', used_pct: 0, resets_at: null },
    {
      name: 'week',
      state: 'open',
      used_pct: 55.0,
      resets_at: '2026-12-20T23:00:00Z'
    },
    {
      name: 'month',
      state: 'open',
      used_pct: 60.0,
      resets_at: '2026-12-31T23:00:00Z'
    },
    {
      name: 'year',
      state: 'open',
      used_pct: 100.0,
      resets_at: '2027-03-01T23:00:00Z'
    }
  ],
  background: {
    used_pct: 52.0,
    state: 'running',
    resets_at: '2026-12-31T23:00:00Z'
  },
  envelope: null,
  breakdown: [
    { group: 'mail', units: 20004, used_pct: 6.0 },
    { group: 'assistant', units: 50010, used_pct: 15.0 },
    { group: 'scribe', units: 10002, used_pct: 3.0 },
    { group: 'drive_indexing', units: 66680, used_pct: 20.0 },
    { group: 'chat_assistant', units: 33340, used_pct: 10.0 },
    { group: 'background', units: 20004, used_pct: 6.0 }
  ]
}

/** The same answer with one window replaced */
export const withWindow = (
  answer: WireAnswer,
  name: string,
  changes: Partial<WireWindow>
): WireAnswer => ({
  ...answer,
  windows: answer.windows.map(window =>
    window.name === name ? { ...window, ...changes } : window
  )
})

/**
 * What `fetchJSON` of the client of cozy-client throws when the stack answers
 * with an error: a `FetchError`, which has the `status` of the answer.
 */
export const makeStackError = (status: number): Error & { status: number } =>
  Object.assign(new Error(`The stack answered ${status}`), { status })
