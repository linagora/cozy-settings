import React from 'react'
import { useI18n } from 'twake-i18n'

import List from 'cozy-ui/transpiled/react/List'

import CopyableField from '@/components/AppAccounts/CopyableField'

const AppAccountsServerSettings = ({ protocol, server }) => {
  const { t } = useI18n()

  const fields = server.url
    ? [{ name: 'url', label: t('AppAccounts.servers.url'), value: server.url }]
    : [
        {
          name: 'host',
          label: t(`AppAccounts.servers.host.${protocol}`),
          value: server.host
        },
        {
          name: 'port',
          label: t('AppAccounts.servers.port'),
          value: String(server.port)
        },
        {
          name: 'security',
          label: t('AppAccounts.servers.security'),
          value: server.security
        }
      ]

  return (
    <List>
      {fields.map(field => (
        <CopyableField
          key={field.name}
          label={field.label}
          value={field.value}
        />
      ))}
    </List>
  )
}

export default AppAccountsServerSettings
