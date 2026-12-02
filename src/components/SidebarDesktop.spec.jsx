import { render, screen } from '@testing-library/react'
import React from 'react'

import flag from 'cozy-flags'

import SidebarDesktop from '@/components/SidebarDesktop'
import AppLike from '@/test/AppLike'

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
})
