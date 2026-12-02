// Hard-coded until the back-end of the application accounts is decided.
const DELAY = 800

const SERVERS = {
  imap: { host: 'imap.example.com', port: 993, security: 'SSL/TLS' },
  smtp: { host: 'smtp.example.com', port: 465, security: 'SSL/TLS' },
  caldav: { url: 'https://dav.example.com/calendars/' },
  carddav: { url: 'https://dav.example.com/addressbooks/' }
}

let appAccounts = [
  {
    id: 'hard-coded_c1',
    name: 'Hard-coded example account',
    createdAt: '2026-10-02T08:14:47Z',
    lastUsedAt: null
  }
]

const wait = () => new Promise(resolve => setTimeout(resolve, DELAY))

export const fetchAppAccounts = async () => {
  await wait()
  return appAccounts
}

export const createAppAccount = async name => {
  await wait()
  appAccounts = [
    ...appAccounts,
    {
      id: `hard-coded_c${Date.now()}`,
      name,
      createdAt: new Date().toISOString(),
      lastUsedAt: null
    }
  ]
  return { login: 'hard-coded@example.com', password: 'hard-coded-password' }
}

export const revokeAppAccount = async id => {
  await wait()
  appAccounts = appAccounts.filter(appAccount => appAccount.id !== id)
}

export const fetchAppAccountsServers = async () => {
  await wait()
  return SERVERS
}
