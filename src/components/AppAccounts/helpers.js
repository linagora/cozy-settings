import flag from 'cozy-flags'

const PROTOCOLS = ['imap', 'smtp', 'caldav', 'carddav']

export const getAppAccountInitials = name => {
  const words = name.replace(/-/g, ' ').split(/\s+/).filter(Boolean)

  if (words.length === 0) {
    return ''
  }

  const initials =
    words.length === 1
      ? [...words[0]].slice(0, 2).join('')
      : `${[...words[0]][0]}${[...words[1]][0]}`

  return initials.toUpperCase()
}

export const getAppAccountsProtocols = servers =>
  PROTOCOLS.filter(
    protocol => servers[protocol]?.host || servers[protocol]?.url
  )

export const isAppAccountsPageEnabled = () =>
  Boolean(flag('settings.applicative-accounts.enabled')) &&
  !flag('settings.applicative-accounts.url')
