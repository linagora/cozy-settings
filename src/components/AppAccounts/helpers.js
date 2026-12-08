import { isAndroid, isIOS } from 'cozy-device-helper'
import flag from 'cozy-flags'

const PROTOCOLS = ['imap', 'smtp', 'caldav', 'carddav']
const DAV_PROTOCOLS = ['caldav', 'carddav']
const HTTP_PROTOCOLS = ['http:', 'https:']
const PHONE_TARGETS = ['ios', 'android']
const PROFILE_LINK_RENEWAL_MARGIN = 60 * 1000
// A client clock ahead of the stack would otherwise renew the link in a loop
const PROFILE_LINK_MIN_RENEWAL_DELAY = 60 * 1000
const TWAKE_SYNC_PACKAGE = 'com.twake.android.sync'

export const TWAKE_SYNC_GOOGLE_PLAY_URL = `https://play.google.com/store/apps/details?id=${TWAKE_SYNC_PACKAGE}`
// The mobile app opens https links in an in-app browser, not in the Play Store
export const TWAKE_SYNC_PLAY_STORE_URL = `market://details?id=${TWAKE_SYNC_PACKAGE}`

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

const parseHttpUrl = url => {
  try {
    const parsedUrl = new URL(url)
    return HTTP_PROTOCOLS.includes(parsedUrl.protocol) ? parsedUrl : null
  } catch {
    return null
  }
}

const findDavServerUrl = servers => {
  const davUrls = DAV_PROTOCOLS.map(protocol =>
    parseHttpUrl(servers[protocol]?.url)
  )
  return davUrls.find(davUrl => davUrl !== null) ?? null
}

const isPhoneTargetAvailable = ({ target, servers }) => {
  const hasDav = findDavServerUrl(servers) !== null

  if (target === 'android') {
    return hasDav
  }

  const protocols = getAppAccountsProtocols(servers)
  const hasMail = protocols.includes('imap') && protocols.includes('smtp')
  return hasMail || hasDav
}

export const getAppAccountsPhoneTargets = servers =>
  PHONE_TARGETS.filter(target => isPhoneTargetAvailable({ target, servers }))

export const findPhonePlatform = () => {
  if (isIOS()) {
    return 'ios'
  }
  if (isAndroid()) {
    return 'android'
  }
  return null
}

export const makeTwakeSyncUrl = ({ login, password, servers }) => {
  const davUrl = findDavServerUrl(servers)
  const userInfo = `${encodeURIComponent(login)}:${encodeURIComponent(password)}`

  return `davx5://${userInfo}@${davUrl.host}${davUrl.pathname}`
}

export const computeProfileLinkRenewalDelay = ({ expiresAt, now }) =>
  Math.max(
    PROFILE_LINK_MIN_RENEWAL_DELAY,
    new Date(expiresAt).getTime() - now - PROFILE_LINK_RENEWAL_MARGIN
  )

export const isAppAccountsPageEnabled = () =>
  Boolean(flag('settings.applicative-accounts.enabled')) &&
  !flag('settings.applicative-accounts.url')
