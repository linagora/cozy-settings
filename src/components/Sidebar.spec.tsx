import { render, screen } from '@testing-library/react'
import React, { ReactChild } from 'react'

import flag from 'cozy-flags'

import {
  AiUsageContext,
  AiUsageState
} from '@/components/AiUsage/AiUsageProvider'
import Sidebar from '@/components/Sidebar'
import AppLike from '@/test/AppLike'
import {
  AI_USAGE_FLAGS,
  OPEN_SESSION,
  makeUsage
} from '@/test/fixtures/aiUsage'

const mockFlag = flag as jest.MockedFunction<typeof flag>

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  NavLink: ({ children }: { children: ReactChild }): JSX.Element => (
    <div data-testid="NavLink">{children}</div>
  )
}))

jest.mock('cozy-flags')

jest.mock('@/components/Premium/PremiumProvider', () => ({
  usePremium: jest.fn(() => ({ isPremium: false }))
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

describe('Sidebar', () => {
  const setup = (state: AiUsageState = { status: 'disabled' }): void => {
    render(
      <AppLike>
        <AiUsageContext.Provider value={{ state, refresh: jest.fn() }}>
          <Sidebar />
        </AiUsageContext.Provider>
      </AppLike>
    )
  }

  it('should be rendered correctly', () => {
    setup()

    screen.getByText('Connected devices')
    screen.getByText('Storage')
    screen.getByText('Web connections')
  })

  it('should display Permission table when flag is on', () => {
    // given
    mockFlag.mockReturnValue(true)

    // when
    setup()

    // then
    screen.getByText('Permissions')
  })

  it('should not display Permission table when flag is off', () => {
    // given
    mockFlag.mockReturnValue(false)

    // when
    setup()

    // then
    expect(screen.queryByText('Permissions')).toBeNull()
  })

  describe('AI usage', () => {
    const readUsage = (answer: unknown): AiUsageState => ({
      status: 'ready',
      usage: makeUsage(answer)
    })

    beforeEach(() => {
      mockFlag.mockImplementation(name => AI_USAGE_FLAGS[name] as boolean)
    })

    it('has an entry where the deployment shows the AI usage', () => {
      setup({ status: 'loading' })

      expect(screen.queryByText('AI usage')).toBeInTheDocument()
    })

    it('has no entry where the deployment does not show the AI usage', () => {
      mockFlag.mockReturnValue(false)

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
