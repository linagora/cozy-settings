import { screen, render } from '@testing-library/react'
import React from 'react'

import { ApplicativeAccountsSection } from '@/components/Profile/ApplicativeAccountsSection'
import AppLike from '@/test/AppLike'

describe('ApplicativeAccountsSection', () => {
  const setup = ({ url }) => {
    render(
      <AppLike>
        <ApplicativeAccountsSection url={url} />
      </AppLike>
    )
  }

  it('should render the title and description', () => {
    setup({ url: 'https://example.com/accounts' })
    expect(screen.getByText('Sync with other apps')).toBeTruthy()
    expect(
      screen.getByText(
        'Use your Twake mail, calendars and contacts in other apps (IMAP, SMTP, CalDAV, CardDAV).'
      )
    ).toBeTruthy()
  })

  it('should render the CTA as an external link to the url', () => {
    setup({ url: 'https://example.com/accounts' })
    const link = screen.getByText('Manage app accounts').closest('a')
    expect(link).toHaveAttribute('href', 'https://example.com/accounts')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(link).not.toHaveAttribute('disabled')
  })
})
