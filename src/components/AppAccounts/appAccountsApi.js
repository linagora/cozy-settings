const APP_ACCOUNTS_ROUTE = '/settings/app-accounts'

export const fetchAppAccounts = async client => {
  const appAccounts = await client.stackClient.fetchJSON(
    'GET',
    APP_ACCOUNTS_ROUTE
  )
  return appAccounts.map(appAccount => ({
    id: appAccount.uid,
    name: appAccount.name ?? appAccount.uid,
    createdAt: appAccount.createdAt ?? null
  }))
}

export const createAppAccount = async (client, name) => {
  const appAccount = await client.stackClient.fetchJSON(
    'POST',
    APP_ACCOUNTS_ROUTE,
    { name }
  )
  return {
    uid: appAccount.uid,
    name,
    login: appAccount.mail,
    password: appAccount.pwd
  }
}

export const createAppAccountProfileLink = async (
  client,
  { uid, name, password }
) => {
  const profileLink = await client.stackClient.fetchJSON(
    'POST',
    `${APP_ACCOUNTS_ROUTE}/mobileconfig`,
    { uid, name, password }
  )
  return { url: profileLink.url, expiresAt: profileLink.expires_at }
}

export const revokeAppAccount = async (client, id) => {
  await client.stackClient.fetchJSON(
    'DELETE',
    `${APP_ACCOUNTS_ROUTE}/${encodeURIComponent(id)}`
  )
}
