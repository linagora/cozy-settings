import { fireEvent, render, screen, within } from '@testing-library/react'
import React from 'react'

import { createMockClient } from 'cozy-client'
import flag from 'cozy-flags'

import { AiUsage } from './AiUsage'
import { AiUsageContext, AiUsageProvider } from './AiUsageProvider'

import AppLike from '@/test/AppLike'
import {
  AI_USAGE_FLAGS,
  DRAWING_ON_THE_ENVELOPE,
  OPEN_SESSION,
  YEAR_USED_UP,
  makeStackError,
  makeUsage,
  withWindow
} from '@/test/fixtures/aiUsage'

jest.mock('cozy-flags')
jest.mock('cozy-bar', () => ({
  BarCenter: ({ children }) => children,
  BarLeft: ({ children }) => children
}))

const renderState = (state, actions = {}) => {
  const value = {
    state,
    refresh: jest.fn(),
    ...actions
  }
  render(
    <AppLike>
      <AiUsageContext.Provider value={value}>
        <AiUsage />
      </AiUsageContext.Provider>
    </AppLike>
  )
  return value
}

const renderUsage = (answer, actions) =>
  renderState({ status: 'ready', usage: makeUsage(answer) }, actions)

const bar = name => within(screen.getByTestId(`ai-usage-${name}`))

describe('AiUsage', () => {
  describe('with the usage of the user', () => {
    it('shows a bar for the session, the week, the month and the year', () => {
      renderUsage(OPEN_SESSION)

      expect(screen.getAllByRole('progressbar')).toHaveLength(4)
      expect(bar('session').queryByText('5-hour session')).toBeInTheDocument()
      expect(bar('week').queryByText('This week')).toBeInTheDocument()
      expect(bar('month').queryByText('This month')).toBeInTheDocument()
      expect(bar('year').queryByText('This year')).toBeInTheDocument()
    })

    it('shows how much each window used, without the decimals', () => {
      renderUsage(OPEN_SESSION)

      expect(bar('session').queryByText('62% used')).toBeInTheDocument()
      expect(bar('session').getByRole('progressbar')).toHaveAttribute(
        'aria-valuenow',
        '62'
      )
      expect(bar('week').queryByText('40% used')).toBeInTheDocument()
      expect(bar('month').queryByText('28% used')).toBeInTheDocument()
      expect(bar('year').queryByText('30% used')).toBeInTheDocument()
    })

    it('says when each window resets, in the timezone of the answer', () => {
      renderUsage(OPEN_SESSION)

      expect(
        bar('session').queryByText('Resets Thursday, December 10 at 18:12')
      ).toBeInTheDocument()
      expect(
        bar('week').queryByText('Resets Monday, December 14 at 00:00')
      ).toBeInTheDocument()
      expect(
        bar('month').queryByText('Resets January 1 at 00:00')
      ).toBeInTheDocument()
      expect(
        bar('year').queryByText('Renews March 2, 2027 at 00:00')
      ).toBeInTheDocument()
    })

    it('shows more than 100% as the stack gives it, on a bar that is full', () => {
      renderUsage(withWindow(OPEN_SESSION, 'year', { used_pct: 103.7 }))

      expect(bar('year').queryByText('103% used')).toBeInTheDocument()
      expect(bar('year').getByRole('progressbar')).toHaveAttribute(
        'aria-valuenow',
        '100'
      )
    })

    it('shows a session that is not open yet, with nothing used and no reset time', () => {
      renderUsage(YEAR_USED_UP)

      expect(
        bar('session').queryByText(
          'Not started. Your session starts with your next AI request.'
        )
      ).toBeInTheDocument()
      expect(bar('session').getByRole('progressbar')).toHaveAttribute(
        'aria-valuenow',
        '0'
      )
      expect(bar('session').queryByText(/^Resets/)).toBe(null)
    })

    it('breaks the month down by service, background work included', () => {
      renderUsage(OPEN_SESSION)

      const breakdown = within(screen.getByTestId('ai-usage-breakdown'))
      expect(breakdown.queryByText('This month by service')).toBeInTheDocument()
      const rows = breakdown.getAllByRole('listitem')
      expect(rows.map(row => row.textContent)).toEqual([
        'Mail2%',
        'Assistant5%',
        'Scribe1%',
        'Drive indexing6%',
        'The assistant in Chat12%',
        'Background work2%'
      ])
    })

    it('says that the shares include what the organization paid for a member who draws on its envelope', () => {
      renderUsage(DRAWING_ON_THE_ENVELOPE)

      expect(
        within(screen.getByTestId('ai-usage-breakdown')).queryByText(
          'The shares include what your organization paid for.'
        )
      ).toBeInTheDocument()
    })

    it('does not say so where nobody paid for the user', () => {
      renderUsage(OPEN_SESSION)

      expect(screen.queryByText(/your organization paid/)).toBe(null)
    })

    it('has no alert while nothing is nearly used up', () => {
      renderUsage(OPEN_SESSION)

      expect(screen.queryByRole('alert')).toBe(null)
    })

    it('warns above 75% of the week and says when it resets', () => {
      renderUsage(withWindow(OPEN_SESSION, 'week', { used_pct: 80 }))

      expect(screen.getByRole('alert')).toHaveTextContent(
        'You have used more than 75% of your AI usage for this week. It resets on Monday, December 14 at 00:00.'
      )
    })

    it('says when AI features are available again to a user whose year is used up', () => {
      renderUsage(YEAR_USED_UP)

      expect(screen.getByRole('alert')).toHaveTextContent(
        'You have reached your AI usage limit for this year. AI features are available again on March 2, 2027 at 00:00.'
      )
    })

    it('says when AI features are available again to a member who has drawn what the organization lets them', () => {
      renderUsage({
        ...DRAWING_ON_THE_ENVELOPE,
        envelope: {
          may_draw: true,
          drawn_units: 500000,
          member_cap_units: 500000
        }
      })

      expect(screen.getByRole('alert')).toHaveTextContent(
        'You have reached your AI usage limit for this year. AI features are available again on January 1, 2027 at 00:00.'
      )
    })

    it('says that background work is paused', () => {
      renderUsage(DRAWING_ON_THE_ENVELOPE)

      expect(screen.getByRole('alert')).toHaveTextContent(
        'AI work in the background, such as indexing your files, is paused until January 1 at 00:00 because it has used its share of this month.'
      )
    })

    it('shows the bars and no alert where usage is counted and nothing is refused', () => {
      renderUsage({ ...YEAR_USED_UP, mode: 'counting' })

      expect(screen.getAllByRole('progressbar')).toHaveLength(4)
      expect(screen.queryByRole('alert')).toBe(null)
    })

    it('says that the usage is not counted where it is not', () => {
      renderUsage({ ...OPEN_SESSION, mode: 'off' })

      expect(
        screen.queryByText('Your AI usage is not counted on this service.')
      ).toBeInTheDocument()
      expect(screen.queryByRole('progressbar')).toBe(null)
    })

    it('asks for a fresh reading when the page opens', () => {
      const { refresh } = renderUsage(OPEN_SESSION)

      expect(refresh).toHaveBeenCalledTimes(1)
    })
  })

  describe('without the usage of the user', () => {
    it('says that the usage is not available where the stack has none to give', () => {
      renderState({ status: 'unavailable' })

      expect(
        screen.queryByText('Your AI usage is not counted on this service.')
      ).toBeInTheDocument()
      expect(screen.queryByRole('progressbar')).toBe(null)
      expect(screen.queryByRole('button')).toBe(null)
    })

    it('says that the usage could not be loaded, and tries again on a click', () => {
      const { refresh } = renderState({ status: 'failed' })
      refresh.mockClear()

      expect(
        screen.queryByText(
          'An error occurred while loading your AI usage, please try again later.'
        )
      ).toBeInTheDocument()
      fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

      expect(refresh).toHaveBeenCalledTimes(1)
    })

    it('shows neither the bars nor a button while the usage loads', () => {
      renderState({ status: 'loading' })

      expect(screen.queryByText('AI usage')).toBeInTheDocument()
      expect(screen.queryByRole('progressbar')).toBe(null)
      expect(screen.queryByRole('button')).toBe(null)
    })
  })

  describe('with the answer of the stack', () => {
    const fetchJSON = jest.fn()

    const renderWithTheStack = () => {
      const client = createMockClient({
        clientFunctions: { stackClient: { fetchJSON } }
      })
      render(
        <AppLike client={client}>
          <AiUsageProvider>
            <AiUsage />
          </AiUsageProvider>
        </AppLike>
      )
    }

    beforeEach(() => {
      flag.mockImplementation(name => AI_USAGE_FLAGS[name])
      fetchJSON.mockReset()
    })

    it('shows the usage that the stack gives', async () => {
      fetchJSON.mockResolvedValue(YEAR_USED_UP)

      renderWithTheStack()

      expect(await screen.findByText('55% used')).toBeInTheDocument()
      expect(screen.getByRole('alert')).toHaveTextContent(
        'You have reached your AI usage limit for this year.'
      )
    })

    it.each([404, 503])(
      'says that the usage is not available when the stack answers %i',
      async status => {
        fetchJSON.mockRejectedValue(makeStackError(status))

        renderWithTheStack()

        expect(
          await screen.findByText(
            'Your AI usage is not counted on this service.'
          )
        ).toBeInTheDocument()
        expect(screen.queryByRole('button')).toBe(null)
      }
    )

    it('says that the usage could not be loaded when the stack fails, and shows it on a retry', async () => {
      fetchJSON
        .mockRejectedValueOnce(makeStackError(500))
        .mockResolvedValue(OPEN_SESSION)

      renderWithTheStack()

      fireEvent.click(await screen.findByRole('button', { name: 'Try again' }))

      expect(await screen.findByText('28% used')).toBeInTheDocument()
      expect(screen.queryByRole('button')).toBe(null)
    })
  })
})
