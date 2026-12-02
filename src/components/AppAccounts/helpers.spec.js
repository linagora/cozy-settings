import flag from 'cozy-flags'

import {
  getAppAccountInitials,
  getAppAccountsProtocols,
  isAppAccountsPageEnabled
} from '@/components/AppAccounts/helpers'

jest.mock('cozy-flags')

describe('getAppAccountInitials', () => {
  it('takes the first two letters of a single-word name', () => {
    expect(getAppAccountInitials('outlook')).toBe('OU')
  })

  it('takes the first letters of the first two words', () => {
    expect(getAppAccountInitials('alpha bravo charlie')).toBe('AB')
  })

  it('counts hyphens as spaces', () => {
    expect(getAppAccountInitials('alpha - bravo')).toBe('AB')
    expect(getAppAccountInitials('alpha-bravo')).toBe('AB')
  })

  it('returns no initials for a blank name', () => {
    expect(getAppAccountInitials(' - ')).toBe('')
  })
})

describe('getAppAccountsProtocols', () => {
  it('lists the protocols that have settings, in the order of the tabs', () => {
    const servers = {
      caldav: { url: 'https://dav.example.com/calendars/' },
      carddav: null,
      imap: { host: 'imap.example.com', port: 993, security: 'SSL/TLS' }
    }

    expect(getAppAccountsProtocols(servers)).toEqual(['imap', 'caldav'])
  })
})

const mockFlags = flags => {
  flag.mockImplementation(name => flags[name] ?? null)
}

describe('isAppAccountsPageEnabled', () => {
  it('shows the page when the feature is enabled without a sign-up url', () => {
    mockFlags({ 'settings.applicative-accounts.enabled': true })
    expect(isAppAccountsPageEnabled()).toBe(true)
  })

  it('keeps the sign-up app while its url is set', () => {
    mockFlags({
      'settings.applicative-accounts.enabled': true,
      'settings.applicative-accounts.url': 'https://signup.example.com'
    })
    expect(isAppAccountsPageEnabled()).toBe(false)
  })

  it('hides the page when the feature is disabled', () => {
    mockFlags({})
    expect(isAppAccountsPageEnabled()).toBe(false)
  })
})
