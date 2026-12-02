import { fireEvent, render, screen } from '@testing-library/react'
import React from 'react'
import { Route, Routes } from 'react-router-dom'

import AppAccountCreation from '@/components/AppAccounts/AppAccountCreation'
import { createAppAccount } from '@/components/AppAccounts/appAccountsApi'
import AppLike from '@/test/AppLike'

jest.mock('cozy-bar', () => ({
  BarCenter: ({ children }) => children,
  BarLeft: ({ children }) => children
}))
jest.mock('@/components/AppAccounts/appAccountsApi')
jest.mock('@/hooks/useHasPassword', () => ({
  useHasPassword: () => ({ hasPassword: false, isComputing: false })
}))
jest.mock(
  '@/components/AppAccounts/AppAccountsServersWrapper',
  () => () => null
)

const setup = path => {
  window.location.hash = `#${path}`

  render(
    <AppLike>
      <Routes>
        <Route path="/app-accounts" element={<div>Account list</div>} />
        <Route path="/app-accounts/new/*" element={<AppAccountCreation />} />
      </Routes>
    </AppLike>
  )
}

const submitName = () => {
  fireEvent.change(screen.getByRole('textbox'), {
    target: { value: 'Outlook' }
  })
  fireEvent.click(screen.getByText('Create account'))
}

describe('AppAccountCreation', () => {
  it('shows the credentials on their own step after the creation', async () => {
    createAppAccount.mockResolvedValue({
      login: 'alice@example.com',
      password: 'S3cret'
    })
    setup('/app-accounts/new')

    submitName()

    expect(await screen.findByText('S3cret')).toBeInTheDocument()
    expect(window.location.hash).toBe('#/app-accounts/new/credentials')
  })

  it('goes back to the list when the credentials step is reloaded', () => {
    setup('/app-accounts/new/credentials')

    expect(screen.queryByText('Account list')).toBeInTheDocument()
  })

  it('tells the user when the account limit is reached', async () => {
    createAppAccount.mockRejectedValue({ status: 409 })
    setup('/app-accounts/new')

    submitName()

    expect(
      await screen.findByText(
        'You have reached the maximum number of application accounts. Revoke one before creating another.'
      )
    ).toBeInTheDocument()
  })
})
