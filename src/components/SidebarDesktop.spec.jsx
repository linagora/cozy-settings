import { render, screen } from '@testing-library/react'
import React from 'react'

import flag from 'cozy-flags'

import { AiUsageContext } from '@/components/AiUsage/AiUsageProvider'
import SidebarDesktop from '@/components/SidebarDesktop'
import AppLike from '@/test/AppLike'
import {
  AI_USAGE_FLAGS,
  OPEN_SESSION,
  makeUsage
} from '@/test/fixtures/aiUsage'

jest.mock('cozy-flags')

jest.mock('@/components/Premium/PremiumProvider', () => ({
  usePremium: jest.fn(() => ({ canOpenPremiumLink: false, premiumLink: null }))
}))

jest.mock('cozy-client', () => ({
  ...jest.requireActual('cozy-client'),
  __esModule: true,
  useInstanceInfo: jest.fn(() => ({
    isLoaded: true,
    instance: { data: {} },
    diskUsage: { data: { used: 100, quota: 200 } }
  }))
}))

describe('SidebarDesktop', () => {
  it('links to the application accounts page when it is enabled', () => {
    flag.mockImplementation(
      name => name === 'settings.applicative-accounts.enabled'
    )

    render(
      <AppLike>
        <SidebarDesktop />
      </AppLike>
    )

    expect(
      screen.queryByText('Application accounts').closest('a')
    ).toHaveAttribute('href', '#/app-accounts')
  })

  describe('AI usage', () => {
    const setup = state => {
      render(
        <AppLike>
          <AiUsageContext.Provider value={{ state, refresh: jest.fn() }}>
            <SidebarDesktop />
          </AiUsageContext.Provider>
        </AppLike>
      )
    }

    const readUsage = answer => ({
      status: 'ready',
      usage: makeUsage(answer)
    })

    beforeEach(() => {
      flag.mockImplementation(name => AI_USAGE_FLAGS[name])
    })

    it('links to the AI usage page where the deployment shows the AI usage', () => {
      setup({ status: 'loading' })

      expect(screen.queryByText('AI usage').closest('a')).toHaveAttribute(
        'href',
        '#/ai-usage'
      )
    })

    it('has no link where the deployment does not show the AI usage', () => {
      flag.mockReturnValue(false)

      setup({ status: 'disabled' })

      expect(screen.queryByText('AI usage')).toBe(null)
    })

    it('says how much of the month is used once the usage is read', () => {
      setup(readUsage(OPEN_SESSION))

      expect(screen.queryByText('28% used')).toBeInTheDocument()
    })

    it('says nothing of the month before the usage is read', () => {
      setup({ status: 'loading' })

      expect(screen.queryByText('28% used')).toBe(null)
      // The storage keeps its own
      expect(screen.queryAllByText(/% used$/)).toHaveLength(1)
    })

    it('says nothing of the month where the stack has no usage to give', () => {
      setup({ status: 'unavailable' })

      expect(screen.queryAllByText(/% used$/)).toHaveLength(1)
    })

    it('says nothing of the month where the usage is not counted', () => {
      setup(readUsage({ ...OPEN_SESSION, mode: 'off' }))

      expect(screen.queryAllByText(/% used$/)).toHaveLength(1)
    })
  })
})
