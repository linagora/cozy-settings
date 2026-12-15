import { AiUsage, AiUsageEnvelope } from './aiUsageApi'

export type AiUsageAlertKind =
  | 'year-100'
  | 'month-100'
  | 'week-100'
  | 'background-stopped'
  | 'year-75'
  | 'month-75'
  | 'week-75'

export interface AiUsageAlert {
  kind: AiUsageAlertKind
  severity: 'error' | 'warning'
  /** When the alert stops being true */
  resetsAt: Date
}

const WARNING_FROM_PCT = 75
const STOP_FROM_PCT = 100

const SEVERITIES: Record<AiUsageAlertKind, AiUsageAlert['severity']> = {
  'year-100': 'error',
  'month-100': 'error',
  'week-100': 'error',
  'background-stopped': 'warning',
  'year-75': 'warning',
  'month-75': 'warning',
  'week-75': 'warning'
}

function hasReachedMemberCap({
  drawnUnits,
  memberCapUnits
}: AiUsageEnvelope): boolean {
  return memberCapUnits !== null && drawnUnits >= memberCapUnits
}

function makeAlert(
  applies: boolean,
  kind: AiUsageAlertKind,
  resetsAt: Date | null
): AiUsageAlert | null {
  return applies && resetsAt !== null
    ? { kind, severity: SEVERITIES[kind], resetsAt }
    : null
}

/**
 * The one alert to show, the first that applies in the order of the banners
 * of the quota service (docs/banners.md of its contracts): what resets last
 * first, and a window that is used up before one that is nearly used up.
 *
 * Nothing is refused in the modes `off` and `counting`, so nothing alerts.
 * The session never alerts: a refusal says when it resets.
 */
export function getAiUsageAlert(usage: AiUsage): AiUsageAlert | null {
  if (usage.mode !== 'caps') return null

  const { envelope } = usage
  const { week, month, year } = usage.windows
  const hasUsedTheYear = year.usedPct >= STOP_FROM_PCT
  const mayDraw = envelope !== null && envelope.mayDraw
  const hasReachedCap = envelope !== null && hasReachedMemberCap(envelope)
  // The year and the month count the own volume only, and the envelope pays
  // for the year only: a member is not stopped by them once the year is used
  // up, while the organization lets the member draw and the cap has room
  const isDrawing = hasUsedTheYear && mayDraw && !hasReachedCap
  // A member held by the cap on the envelope is back when the month ends
  const yearStopResetsAt = mayDraw ? month.resetsAt : year.resetsAt

  const alerts = [
    makeAlert(hasUsedTheYear && !isDrawing, 'year-100', yearStopResetsAt),
    makeAlert(
      month.usedPct >= STOP_FROM_PCT && !isDrawing,
      'month-100',
      month.resetsAt
    ),
    makeAlert(week.usedPct >= STOP_FROM_PCT, 'week-100', week.resetsAt),
    makeAlert(
      usage.background.state === 'stopped',
      'background-stopped',
      usage.background.resetsAt
    ),
    makeAlert(year.usedPct >= WARNING_FROM_PCT, 'year-75', year.resetsAt),
    makeAlert(month.usedPct >= WARNING_FROM_PCT, 'month-75', month.resetsAt),
    makeAlert(week.usedPct >= WARNING_FROM_PCT, 'week-75', week.resetsAt)
  ]

  return alerts.find(alert => alert !== null) ?? null
}
