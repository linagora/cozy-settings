import flag from 'cozy-flags'

import {
  computeProfileLinkRenewalDelay,
  getAppAccountInitials,
  getAppAccountsPhoneTargets,
  getAppAccountsProtocols,
  isAppAccountsPageEnabled,
  makeTwakeSyncUrl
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

describe('getAppAccountsPhoneTargets', () => {
  const mail = {
    imap: { host: 'imap.example.com', port: 993, security: 'SSL/TLS' },
    smtp: { host: 'smtp.example.com', port: 465, security: 'SSL/TLS' }
  }

  it('offers both phones when calendars or contacts are served', () => {
    const servers = { carddav: { url: 'https://dav.example.com/' } }

    expect(getAppAccountsPhoneTargets(servers)).toEqual(['ios', 'android'])
  })

  it('offers only the iPhone for the mail alone', () => {
    expect(getAppAccountsPhoneTargets(mail)).toEqual(['ios'])
  })

  it('offers no phone for half of the mail settings', () => {
    expect(getAppAccountsPhoneTargets({ imap: mail.imap })).toEqual([])
  })

  it('offers no phone for a DAV url without a scheme', () => {
    const servers = { caldav: { url: 'dav.example.com/calendars/' } }

    expect(getAppAccountsPhoneTargets(servers)).toEqual([])
  })

  it('offers no phone for a DAV url with a port and no scheme', () => {
    const servers = { caldav: { url: 'dav.example.com:8443/calendars/' } }

    expect(getAppAccountsPhoneTargets(servers)).toEqual([])
  })
})

describe('Twake Sync links', () => {
  const credentials = {
    login: 'alice@example.com',
    password: 'AbC3@-2xYz!-9pQr#-pQ5$'
  }
  const servers = {
    caldav: { url: 'https://dav.example.com:8443/calendars/' },
    carddav: { url: 'https://contacts.example.com/' }
  }

  it('fills in the CalDAV server with encoded credentials', () => {
    expect(makeTwakeSyncUrl({ ...credentials, servers })).toBe(
      'davx5://alice%40example.com:AbC3%40-2xYz!-9pQr%23-pQ5%24@dav.example.com:8443/calendars/'
    )
  })

  it('falls back to the CardDAV server without CalDAV', () => {
    expect(
      makeTwakeSyncUrl({
        ...credentials,
        servers: { carddav: servers.carddav }
      })
    ).toBe(
      'davx5://alice%40example.com:AbC3%40-2xYz!-9pQr%23-pQ5%24@contacts.example.com/'
    )
  })

  it('skips an empty CalDAV url for the CardDAV server', () => {
    expect(
      makeTwakeSyncUrl({
        ...credentials,
        servers: { caldav: { url: '' }, carddav: servers.carddav }
      })
    ).toBe(
      'davx5://alice%40example.com:AbC3%40-2xYz!-9pQr%23-pQ5%24@contacts.example.com/'
    )
  })
})

describe('computeProfileLinkRenewalDelay', () => {
  const now = new Date('2026-12-08T10:00:00Z').getTime()

  it('renews the link one minute before it expires', () => {
    expect(
      computeProfileLinkRenewalDelay({
        expiresAt: '2026-12-08T10:08:00Z',
        now
      })
    ).toBe(7 * 60 * 1000)
  })

  it('waits a minute before renewing when the client clock runs ahead', () => {
    expect(
      computeProfileLinkRenewalDelay({
        expiresAt: '2026-12-08T09:55:00Z',
        now
      })
    ).toBe(60 * 1000)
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
