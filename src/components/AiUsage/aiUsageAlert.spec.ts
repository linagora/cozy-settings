import { getAiUsageAlert } from './aiUsageAlert'

import {
  DRAWING_ON_THE_ENVELOPE,
  OPEN_SESSION,
  YEAR_USED_UP,
  makeUsage,
  withWindow
} from '@/test/fixtures/aiUsage'

const weekEnds = new Date('2026-12-13T23:00:00Z')
const monthEnds = new Date('2026-12-31T23:00:00Z')
const yearEnds = new Date('2027-03-01T23:00:00Z')

describe('getAiUsageAlert', () => {
  it('has no alert while the week, the month and the year are under 75%', () => {
    expect(getAiUsageAlert(makeUsage(OPEN_SESSION))).toBe(null)
  })

  it.each([
    ['week', weekEnds],
    ['month', monthEnds],
    ['year', yearEnds]
  ])('warns from 75%% of the %s', (name, resetsAt) => {
    const answer = withWindow(OPEN_SESSION, name, { used_pct: 75 })

    expect(getAiUsageAlert(makeUsage(answer))).toEqual({
      kind: `${name}-75`,
      severity: 'warning',
      resetsAt
    })
  })

  it('has no alert just under 75%', () => {
    const answer = withWindow(OPEN_SESSION, 'week', { used_pct: 74.99 })

    expect(getAiUsageAlert(makeUsage(answer))).toBe(null)
  })

  it.each([
    ['week', weekEnds],
    ['month', monthEnds],
    ['year', yearEnds]
  ])('stops at 100%% of the %s', (name, resetsAt) => {
    const answer = withWindow(OPEN_SESSION, name, { used_pct: 100 })

    expect(getAiUsageAlert(makeUsage(answer))).toEqual({
      kind: `${name}-100`,
      severity: 'error',
      resetsAt
    })
  })

  it('stops a user whose year is used up and who has no envelope to draw on', () => {
    expect(getAiUsageAlert(makeUsage(YEAR_USED_UP))).toEqual({
      kind: 'year-100',
      severity: 'error',
      resetsAt: yearEnds
    })
  })

  it('names what resets last when several windows are used up', () => {
    const weekAndMonth = withWindow(
      withWindow(OPEN_SESSION, 'week', { used_pct: 100 }),
      'month',
      { used_pct: 100 }
    )
    const all = withWindow(weekAndMonth, 'year', { used_pct: 100 })

    expect(getAiUsageAlert(makeUsage(weekAndMonth))?.kind).toBe('month-100')
    expect(getAiUsageAlert(makeUsage(all))?.kind).toBe('year-100')
  })

  it('puts a window that is used up before one that is nearly used up', () => {
    const answer = withWindow(
      withWindow(OPEN_SESSION, 'year', { used_pct: 90 }),
      'week',
      { used_pct: 100 }
    )

    expect(getAiUsageAlert(makeUsage(answer))?.kind).toBe('week-100')
  })

  it('warns that background work is paused, until the month ends', () => {
    const answer = {
      ...OPEN_SESSION,
      background: { ...OPEN_SESSION.background, state: 'stopped' }
    }

    expect(getAiUsageAlert(makeUsage(answer))).toEqual({
      kind: 'background-stopped',
      severity: 'warning',
      resetsAt: monthEnds
    })
  })

  it('puts the pause of background work before a window that is nearly used up', () => {
    const answer = {
      ...withWindow(OPEN_SESSION, 'year', { used_pct: 80 }),
      background: { ...OPEN_SESSION.background, state: 'stopped' }
    }

    expect(getAiUsageAlert(makeUsage(answer))?.kind).toBe('background-stopped')
  })

  it('puts a window that is used up before the pause of background work', () => {
    const answer = {
      ...withWindow(OPEN_SESSION, 'week', { used_pct: 100 }),
      background: { ...OPEN_SESSION.background, state: 'stopped' }
    }

    expect(getAiUsageAlert(makeUsage(answer))?.kind).toBe('week-100')
  })

  describe('for a user who draws on the envelope of the organization', () => {
    const running = { ...DRAWING_ON_THE_ENVELOPE.background, state: 'running' }

    it('is not stopped by the year or the month, which count the own volume', () => {
      const answer = {
        ...withWindow(DRAWING_ON_THE_ENVELOPE, 'month', { used_pct: 100 }),
        background: running
      }

      expect(getAiUsageAlert(makeUsage(answer))).toEqual({
        kind: 'year-75',
        severity: 'warning',
        resetsAt: yearEnds
      })
    })

    it('is still stopped by the week, which the envelope does not lift', () => {
      const answer = {
        ...withWindow(DRAWING_ON_THE_ENVELOPE, 'week', { used_pct: 100 }),
        background: running
      }

      expect(getAiUsageAlert(makeUsage(answer))?.kind).toBe('week-100')
    })

    it('hears about the pause of background work', () => {
      expect(getAiUsageAlert(makeUsage(DRAWING_ON_THE_ENVELOPE))?.kind).toBe(
        'background-stopped'
      )
    })

    it('is stopped until the month ends when the cap on what a member draws is reached', () => {
      const answer = {
        ...DRAWING_ON_THE_ENVELOPE,
        envelope: {
          may_draw: true,
          drawn_units: 500000,
          member_cap_units: 500000
        },
        background: running
      }

      expect(getAiUsageAlert(makeUsage(answer))).toEqual({
        kind: 'year-100',
        severity: 'error',
        resetsAt: monthEnds
      })
    })

    it('is stopped until the year ends when the organization does not let the member draw', () => {
      const answer = {
        ...DRAWING_ON_THE_ENVELOPE,
        envelope: {
          may_draw: false,
          drawn_units: 0,
          member_cap_units: null
        },
        background: running
      }

      expect(getAiUsageAlert(makeUsage(answer))).toEqual({
        kind: 'year-100',
        severity: 'error',
        resetsAt: yearEnds
      })
    })

    it('draws with no cap when the organization sets none', () => {
      const answer = {
        ...DRAWING_ON_THE_ENVELOPE,
        envelope: {
          may_draw: true,
          drawn_units: 900000,
          member_cap_units: null
        },
        background: running
      }

      expect(getAiUsageAlert(makeUsage(answer))?.kind).toBe('year-75')
    })
  })

  describe('for a member whom the organization lets draw, before the year is used up', () => {
    // The envelope pays for the year only, once the own volume of it is used up
    const mayDraw = {
      may_draw: true,
      drawn_units: 0,
      member_cap_units: null
    }

    it('is stopped by the month, which the envelope does not pay for', () => {
      const answer = {
        ...withWindow(OPEN_SESSION, 'month', { used_pct: 100 }),
        envelope: mayDraw
      }

      expect(getAiUsageAlert(makeUsage(answer))).toEqual({
        kind: 'month-100',
        severity: 'error',
        resetsAt: monthEnds
      })
    })

    it('is stopped by the week, as anyone is', () => {
      const answer = {
        ...withWindow(OPEN_SESSION, 'week', { used_pct: 100 }),
        envelope: mayDraw
      }

      expect(getAiUsageAlert(makeUsage(answer))?.kind).toBe('week-100')
    })
  })

  it('never alerts about the session', () => {
    const answer = withWindow(OPEN_SESSION, 'session', { used_pct: 100 })

    expect(getAiUsageAlert(makeUsage(answer))).toBe(null)
  })

  it.each(['counting', 'off'])(
    'has no alert in the mode %s, where nothing is refused',
    mode => {
      expect(getAiUsageAlert(makeUsage({ ...YEAR_USED_UP, mode }))).toBe(null)
    }
  )
})
