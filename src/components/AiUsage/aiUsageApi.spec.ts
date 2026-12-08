import { fetchAiUsage } from './aiUsageApi'

import logger from '@/lib/logger'
import {
  DRAWING_ON_THE_ENVELOPE,
  OPEN_SESSION,
  makeStackError
} from '@/test/fixtures/aiUsage'

jest.mock('@/lib/logger', () => ({ error: jest.fn() }))

const mockLoggerError = logger.error as jest.MockedFunction<typeof logger.error>
const fetchJSON = jest.fn()
const client = { stackClient: { fetchJSON } }

const answerWith = (body: unknown): void => {
  fetchJSON.mockResolvedValueOnce(body)
}

const failWith = (error: unknown): void => {
  fetchJSON.mockRejectedValueOnce(error)
}

describe('fetchAiUsage', () => {
  beforeEach(() => {
    fetchJSON.mockReset()
    mockLoggerError.mockClear()
  })

  it('asks the stack for the usage of the user', async () => {
    answerWith(OPEN_SESSION)

    await fetchAiUsage(client)

    expect(fetchJSON).toHaveBeenCalledTimes(1)
    expect(fetchJSON).toHaveBeenCalledWith('GET', '/ai/usage')
  })

  it('reads a session that is not open, the envelope drawn on and a background share that is used up', async () => {
    answerWith(DRAWING_ON_THE_ENVELOPE)

    const result = await fetchAiUsage(client)

    expect(result.ok && result.usage.windows.session).toEqual({
      name: 'session',
      state: 'idle',
      usedPct: 0,
      resetsAt: null
    })
    expect(result.ok && result.usage.envelope).toEqual({
      mayDraw: true,
      drawnUnits: 120000,
      memberCapUnits: 500000
    })
    expect(result.ok && result.usage.background.state).toBe('stopped')
  })

  it('keeps the percentages as the stack gives them', async () => {
    answerWith(DRAWING_ON_THE_ENVELOPE)

    const result = await fetchAiUsage(client)

    expect(result.ok && result.usage.windows.month.usedPct).toBe(
      39.00719856028794
    )
  })

  it.each([404, 503])(
    'says that the usage is unavailable when the stack answers %i',
    async status => {
      failWith(makeStackError(status))

      expect(await fetchAiUsage(client)).toEqual({
        ok: false,
        reason: 'unavailable'
      })
      expect(logger.error).not.toHaveBeenCalled()
    }
  )

  it.each([401, 403, 500, 502])(
    'says that the usage could not be read when the stack answers %i',
    async status => {
      failWith(makeStackError(status))

      expect(await fetchAiUsage(client)).toEqual({
        ok: false,
        reason: 'failed'
      })
    }
  )

  it('says that the usage could not be read when the stack cannot be reached', async () => {
    failWith(new TypeError('Failed to fetch'))

    expect(await fetchAiUsage(client)).toEqual({ ok: false, reason: 'failed' })
  })

  it('logs why the usage could not be read', async () => {
    const failure = makeStackError(500)
    failWith(failure)

    await fetchAiUsage(client)

    expect(logger.error).toHaveBeenCalledWith(expect.any(String), failure)
  })

  it.each([
    ['has no windows', { ...OPEN_SESSION, windows: [] }],
    ['has an unknown mode', { ...OPEN_SESSION, mode: 'unlimited' }],
    [
      'has a reset time that is not a date',
      {
        ...OPEN_SESSION,
        windows: OPEN_SESSION.windows.map(window =>
          window.name === 'week' ? { ...window, resets_at: 'Monday' } : window
        )
      }
    ],
    [
      'has an envelope whose cap is not a number',
      {
        ...OPEN_SESSION,
        envelope: { may_draw: true, drawn_units: 0, member_cap_units: 'none' }
      }
    ],
    ['is not an object', 'ok']
  ])(
    'says that the usage could not be read when the answer %s',
    async (_, body) => {
      answerWith(body)

      expect(await fetchAiUsage(client)).toEqual({
        ok: false,
        reason: 'failed'
      })
      expect(logger.error).toHaveBeenCalledTimes(1)
    }
  )

  it('leaves out a group of the breakdown that it does not know', async () => {
    answerWith({
      ...OPEN_SESSION,
      breakdown: [
        ...OPEN_SESSION.breakdown,
        { group: 'translation', units: 10, used_pct: 0.1 }
      ]
    })

    const result = await fetchAiUsage(client)

    expect(result.ok && result.usage.breakdown.map(row => row.group)).toEqual([
      'mail',
      'assistant',
      'scribe',
      'drive_indexing',
      'chat_assistant',
      'background'
    ])
  })

  it('reads the four windows, the background share and the breakdown', async () => {
    answerWith(OPEN_SESSION)

    const result = await fetchAiUsage(client)

    expect(result).toEqual({
      ok: true,
      usage: {
        mode: 'caps',
        timezone: 'Europe/Paris',
        windows: {
          session: {
            name: 'session',
            state: 'open',
            usedPct: 62.5,
            resetsAt: new Date('2026-12-10T17:12:08Z')
          },
          week: {
            name: 'week',
            state: 'open',
            usedPct: 40,
            resetsAt: new Date('2026-12-13T23:00:00Z')
          },
          month: {
            name: 'month',
            state: 'open',
            usedPct: 28.5,
            resetsAt: new Date('2026-12-31T23:00:00Z')
          },
          year: {
            name: 'year',
            state: 'open',
            usedPct: 30,
            resetsAt: new Date('2027-03-01T23:00:00Z')
          }
        },
        background: {
          usedPct: 17,
          state: 'running',
          resetsAt: new Date('2026-12-31T23:00:00Z')
        },
        envelope: null,
        breakdown: [
          { group: 'mail', usedPct: 2 },
          { group: 'assistant', usedPct: 5 },
          { group: 'scribe', usedPct: 1 },
          { group: 'drive_indexing', usedPct: 6 },
          { group: 'chat_assistant', usedPct: 12 },
          { group: 'background', usedPct: 2.5 }
        ]
      }
    })
  })
})
