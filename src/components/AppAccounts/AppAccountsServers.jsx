import React, { useState } from 'react'
import { useI18n } from 'twake-i18n'

import Tab from 'cozy-ui/transpiled/react/Tab'
import Tabs from 'cozy-ui/transpiled/react/Tabs'
import Typography from 'cozy-ui/transpiled/react/Typography'

import AppAccountsServerSettings from '@/components/AppAccounts/AppAccountsServerSettings'

const PROTOCOLS = ['imap', 'smtp', 'caldav', 'carddav']

const AppAccountsServers = ({ servers }) => {
  const { t } = useI18n()

  const protocols = Object.keys(servers).filter(key => PROTOCOLS.includes(key))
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
