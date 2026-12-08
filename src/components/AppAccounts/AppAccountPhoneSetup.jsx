import React, { useState } from 'react'
import { useI18n } from 'twake-i18n'

import flag from 'cozy-flags'
import Tab from 'cozy-ui/transpiled/react/Tab'
import Tabs from 'cozy-ui/transpiled/react/Tabs'

import AppAccountAndroidSetup from '@/components/AppAccounts/AppAccountAndroidSetup'
import AppAccountIosSetupWrapper from '@/components/AppAccounts/AppAccountIosSetupWrapper'
import {
  findPhonePlatform,
  getAppAccountsPhoneTargets
} from '@/components/AppAccounts/helpers'

const AppAccountPhoneSetup = ({ credentials }) => {
  const { t } = useI18n()
  const servers = flag('settings.applicative-accounts.servers') ?? {}

  const phonePlatform = findPhonePlatform()
  const isButton = phonePlatform !== null
  const availableTargets = getAppAccountsPhoneTargets(servers)
  const targets = isButton
    ? availableTargets.filter(target => target === phonePlatform)
    : availableTargets
  const [selectedTarget, setSelectedTarget] = useState(targets[0])

  if (targets.length === 0) {
    return null
  }

  const hasTabs = targets.length > 1

  return (
    <>
      {hasTabs && (
        <Tabs
          className="u-mt-1"
          value={selectedTarget}
          indicatorColor="primary"
          textColor="primary"
          narrowed
          onChange={(event, target) => setSelectedTarget(target)}
        >
          {targets.map(target => (
            <Tab
              key={target}
              value={target}
              label={t(`AppAccounts.phone_setup.tabs.${target}`)}
            />
          ))}
        </Tabs>
      )}
      <div className={hasTabs ? 'u-mt-half' : 'u-mt-1'}>
        {selectedTarget === 'ios' && (
          <AppAccountIosSetupWrapper
            credentials={credentials}
            isButton={isButton}
          />
        )}
        {selectedTarget === 'android' && (
          <AppAccountAndroidSetup
            credentials={credentials}
            servers={servers}
            isButton={isButton}
          />
        )}
      </div>
    </>
  )
}

export default AppAccountPhoneSetup
