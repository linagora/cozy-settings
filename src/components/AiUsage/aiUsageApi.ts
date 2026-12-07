import logger from '@/lib/logger'

export type AiUsageMode = 'off' | 'counting' | 'caps'

export type AiUsageWindowName = 'session' | 'week' | 'month' | 'year'

export type AiUsageGroup =
  | 'mail'
  | 'assistant'
  | 'scribe'
  | 'drive_indexing'
  | 'chat_assistant'
  | 'background'

export interface AiUsageWindow {
  name: AiUsageWindowName
  /** `idle` for a session that no call has opened, or whose 5 hours have passed */
  state: 'idle' | 'open'
  /** Not rounded and not capped: it can pass 100 */
  usedPct: number
  /** `null` when idle */
  resetsAt: Date | null
}

export interface AiUsageBackground {
  usedPct: number
  /** `stopped` when the share of the month open to background work is used up */
  state: 'running' | 'stopped'
  resetsAt: Date
}

export interface AiUsageEnvelope {
  mayDraw: boolean
  drawnUnits: number
  /** `null` for no cap */
  memberCapUnits: number | null
}

export interface AiUsageBreakdownRow {
  group: AiUsageGroup
  /** The group's share of the month's cap, not rounded */
  usedPct: number
}

export interface AiUsage {
  mode: AiUsageMode
  /** The IANA timezone in which the windows are counted */
  timezone: string
  windows: Record<AiUsageWindowName, AiUsageWindow>
  background: AiUsageBackground
  /** `null` for a user outside an organization */
  envelope: AiUsageEnvelope | null
  breakdown: AiUsageBreakdownRow[]
}

export type FetchAiUsageResult =
  | { ok: true; usage: AiUsage }
  /**
   * `unavailable`: this deployment has no usage to give. `failed`: the usage
   * could not be read, and can be again.
   */
  | { ok: false; reason: 'unavailable' | 'failed' }

/** What `fetchAiUsage` needs of the client of cozy-client */
export interface AiUsageClient {
  stackClient: {
    fetchJSON: (method: 'GET', path: string) => Promise<unknown>
  }
}

const MODES = ['off', 'counting', 'caps'] as const
const WINDOW_NAMES = ['session', 'week', 'month', 'year'] as const
const WINDOW_STATES = ['idle', 'open'] as const
const BACKGROUND_STATES = ['running', 'stopped'] as const
const GROUPS = [
  'mail',
  'assistant',
  'scribe',
  'drive_indexing',
  'chat_assistant',
  'background'
] as const

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isOneOf<T extends string>(
  options: readonly T[],
  value: unknown
): value is T {
  return (
    typeof value === 'string' && (options as readonly string[]).includes(value)
  )
}

function toNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? value
    : null
}

function toDate(value: unknown): Date | null {
  if (typeof value !== 'string') return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

function normalizeWindow(raw: unknown): AiUsageWindow | null {
  if (!isRecord(raw)) return null
  const { name, state } = raw
  const usedPct = toNumber(raw.used_pct)
  const resetsAt = raw.resets_at === null ? null : toDate(raw.resets_at)
  if (
    !isOneOf(WINDOW_NAMES, name) ||
    !isOneOf(WINDOW_STATES, state) ||
    usedPct === null ||
    (state === 'open' && resetsAt === null)
  ) {
    return null
  }
  return { name, state, usedPct, resetsAt }
}

function normalizeWindows(
  raw: unknown
): Record<AiUsageWindowName, AiUsageWindow> | null {
  if (!Array.isArray(raw)) return null
  const windows = raw.map(normalizeWindow)
  const byName = (name: AiUsageWindowName): AiUsageWindow | null =>
    windows.find(window => window?.name === name) ?? null
  const session = byName('session')
  const week = byName('week')
  const month = byName('month')
  const year = byName('year')
  return session && week && month && year
    ? { session, week, month, year }
    : null
}

function normalizeBackground(raw: unknown): AiUsageBackground | null {
  if (!isRecord(raw)) return null
  const { state } = raw
  const usedPct = toNumber(raw.used_pct)
  const resetsAt = toDate(raw.resets_at)
  if (
    !isOneOf(BACKGROUND_STATES, state) ||
    usedPct === null ||
    resetsAt === null
  ) {
    return null
  }
  return { usedPct, state, resetsAt }
}

function normalizeEnvelope(raw: unknown): AiUsageEnvelope | null {
  if (!isRecord(raw)) return null
  const drawnUnits = toNumber(raw.drawn_units)
  const hasNoCap = raw.member_cap_units === null
  const memberCapUnits = hasNoCap ? null : toNumber(raw.member_cap_units)
  if (
    typeof raw.may_draw !== 'boolean' ||
    drawnUnits === null ||
    (!hasNoCap && memberCapUnits === null)
  ) {
    return null
  }
  return { mayDraw: raw.may_draw, drawnUnits, memberCapUnits }
}

function normalizeBreakdown(raw: unknown): AiUsageBreakdownRow[] | null {
  if (!Array.isArray(raw)) return null
  const rows: AiUsageBreakdownRow[] = []
  for (const row of raw) {
    if (!isRecord(row)) return null
    // A group that this app does not know has no label to show
    if (!isOneOf(GROUPS, row.group)) continue
    const usedPct = toNumber(row.used_pct)
    if (usedPct === null) return null
    rows.push({ group: row.group, usedPct })
  }
  return rows
}

/**
 * Reads from the usage answer what the page shows, and trusts the answer for
 * nothing.
 *
 * @returns null when the answer is not the one the contract describes
 */
export function normalizeAiUsage(raw: unknown): AiUsage | null {
  if (!isRecord(raw)) return null
  const windows = normalizeWindows(raw.windows)
  const background = normalizeBackground(raw.background)
  const hasNoEnvelope = raw.envelope === null
  const envelope = hasNoEnvelope ? null : normalizeEnvelope(raw.envelope)
  const breakdown = normalizeBreakdown(raw.breakdown)
  if (
    !isOneOf(MODES, raw.mode) ||
    typeof raw.timezone !== 'string' ||
    windows === null ||
    background === null ||
    (!hasNoEnvelope && envelope === null) ||
    breakdown === null
  ) {
    return null
  }
  return {
    mode: raw.mode,
    timezone: raw.timezone,
    windows,
    background,
    envelope,
    breakdown
  }
}

const AI_USAGE_ROUTE = '/ai/usage'

// The route is not there (404), or the stack has no quota service to ask (503)
const UNAVAILABLE_STATUSES = [404, 503]

function getErrorStatus(error: unknown): number | null {
  return isRecord(error) && typeof error.status === 'number'
    ? error.status
    : null
}

/**
 * Reads what the user has used, from cozy-stack, which gives the answer of
 * the quota service as it is.
 *
 * Where the stack answers 404 or 503 the usage is `unavailable` on this
 * deployment. Any other failure is `failed`.
 */
export async function fetchAiUsage(
  client: AiUsageClient
): Promise<FetchAiUsageResult> {
  try {
    const answer = await client.stackClient.fetchJSON('GET', AI_USAGE_ROUTE)
    const usage = normalizeAiUsage(answer)
    if (usage === null) {
      logger.error('AI usage: the answer is not the one of the contract')
      return { ok: false, reason: 'failed' }
    }
    return { ok: true, usage }
  } catch (error) {
    const status = getErrorStatus(error)
    if (status !== null && UNAVAILABLE_STATUSES.includes(status)) {
      return { ok: false, reason: 'unavailable' }
    }
    logger.error('AI usage: the stack could not give the usage', error)
    return { ok: false, reason: 'failed' }
  }
}
