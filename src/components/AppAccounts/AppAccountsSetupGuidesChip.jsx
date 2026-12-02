import { HelpOutlined, Icon } from '@linagora/twake-icons'
import React from 'react'
import { useI18n } from 'twake-i18n'

import Chip from 'cozy-ui/transpiled/react/Chips'

const SETUP_GUIDES_URL =
  'https://support.twake.app/use-application-accounts-to-sync-mail-contacts-calendars/'

const AppAccountsSetupGuidesChip = () => {
  const { t } = useI18n()

  return (
    <Chip
      style={{ height: '2.25rem' }}
      component="a"
      href={SETUP_GUIDES_URL}
      target="_blank"
      rel="noopener noreferrer"
      clickable
      icon={<Icon icon={HelpOutlined} />}
      label={t('AppAccounts.setup_guides')}
    />
  )
}

export default AppAccountsSetupGuidesChip
