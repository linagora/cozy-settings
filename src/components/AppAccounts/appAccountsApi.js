const APP_ACCOUNTS_ROUTE = '/settings/app-accounts'

export const fetchAppAccounts = async client => {
  const appAccounts = await client.stackClient.fetchJSON(
    'GET',
    APP_ACCOUNTS_ROUTE
  )
  return appAccounts.map(appAccount => ({
    id: appAccount.uid,
    name: appAccount.name ?? appAccount.uid,
    createdAt: appAccount.created_at ?? null
  }))
}

export const createAppAccount = async (client, name) => {
  const appAccount = await client.stackClient.fetchJSON(
    'POST',
    APP_ACCOUNTS_ROUTE,
    { name }
  )
  return { login: appAccount.mail, password: appAccount.pwd }
}

export const revokeAppAccount = async (client, id) => {
  await client.stackClient.fetchJSON(
    'DELETE',
    `${APP_ACCOUNTS_ROUTE}/${encodeURIComponent(id)}`
  )
}
