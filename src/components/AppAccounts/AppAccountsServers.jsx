import React, { useState } from 'react'
import { useI18n } from 'twake-i18n'

import flag from 'cozy-flags'
import Tab from 'cozy-ui/transpiled/react/Tab'
import Tabs from 'cozy-ui/transpiled/react/Tabs'
import Typography from 'cozy-ui/transpiled/react/Typography'

import AppAccountsServerSettings from '@/components/AppAccounts/AppAccountsServerSettings'
import { getAppAccountsProtocols } from '@/components/AppAccounts/helpers'

const AppAccountsServers = () => {
  const { t } = useI18n()
  const servers = flag('settings.applicative-accounts.servers') ?? {}

  const protocols = getAppAccountsProtocols(servers)
  const [selectedProtocol, setSelectedProtocol] = useState(protocols[0])

  if (protocols.length === 0) {
    return (
      <Typography variant="body1">{t('AppAccounts.servers.empty')}</Typography>
    )
  }

  return (
    <>
      <Tabs
        value={selectedProtocol}
        indicatorColor="primary"
        textColor="primary"
        narrowed
        onChange={(event, protocol) => setSelectedProtocol(protocol)}
      >
        {protocols.map(protocol => (
          <Tab
            key={protocol}
            value={protocol}
            label={t(`AppAccounts.servers.protocol.${protocol}`)}
          />
        ))}
      </Tabs>
      <AppAccountsServerSettings
        protocol={selectedProtocol}
        server={servers[selectedProtocol]}
      />
    </>
  )
}

export default AppAccountsServers
