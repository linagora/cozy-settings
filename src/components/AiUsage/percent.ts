import { AiUsageState } from './AiUsageProvider'

/**
 * The integer part, as the quota service asks for, so that 100 shows only
 * once the window is used up. The percentage is not capped: a call in
 * progress finishes after the cap, so it can pass 100.
 */
export function getShownPercent(usedPct: number): number {
  return Math.floor(usedPct)
}

/**
 * What the sidebar shows under the entry of the page: the month, once the
 * usage is read and where it is counted.
 */
export function getMonthPercent(state: AiUsageState): number | null {
  if (state.status !== 'ready' || state.usage.mode === 'off') return null

  return getShownPercent(state.usage.windows.month.usedPct)
}
