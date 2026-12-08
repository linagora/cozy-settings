import { getMonthPercent, getShownPercent } from './percent'

import { OPEN_SESSION, makeUsage, withWindow } from '@/test/fixtures/aiUsage'

describe('getShownPercent', () => {
  it('shows the integer part, which the quota service asks for', () => {
    expect(getShownPercent(62.9)).toBe(62)
    expect(getShownPercent(99.99)).toBe(99)
    expect(getShownPercent(0.4)).toBe(0)
  })

  it('shows 100 once the window is used up, and more when a call that finishes after the cap passes it', () => {
    expect(getShownPercent(100)).toBe(100)
    expect(getShownPercent(103.7)).toBe(103)
  })
})

describe('getMonthPercent', () => {
  it('gives the percent of the month once the usage is read', () => {
    const usage = makeUsage(OPEN_SESSION)

    expect(getMonthPercent({ status: 'ready', usage })).toBe(28)
  })

  it('shows 0 for a month that has no usage yet', () => {
    const usage = makeUsage(withWindow(OPEN_SESSION, 'month', { used_pct: 0 }))

    expect(getMonthPercent({ status: 'ready', usage })).toBe(0)
  })

  it('has nothing to say before the usage is read', () => {
    expect(getMonthPercent({ status: 'disabled' })).toBe(null)
    expect(getMonthPercent({ status: 'loading' })).toBe(null)
    expect(getMonthPercent({ status: 'unavailable' })).toBe(null)
    expect(getMonthPercent({ status: 'failed' })).toBe(null)
  })

  it('has nothing to say where the usage is not counted', () => {
    const usage = makeUsage({ ...OPEN_SESSION, mode: 'off' })

    expect(getMonthPercent({ status: 'ready', usage })).toBe(null)
  })
})
