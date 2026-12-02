import React from 'react'
import { useI18n } from 'twake-i18n'

import Alert from 'cozy-ui/transpiled/react/Alert'
import AlertTitle from 'cozy-ui/transpiled/react/AlertTitle'
import Box from 'cozy-ui/transpiled/react/Box'
import Buttons from 'cozy-ui/transpiled/react/Buttons'
import List from 'cozy-ui/transpiled/react/List'
import Typography from 'cozy-ui/transpiled/react/Typography'

import AppAccountsServersWrapper from '@/components/AppAccounts/AppAccountsServersWrapper'
import CopyableField from '@/components/AppAccounts/CopyableField'

const AppAccountCredentials = ({ credentials, onFinish }) => {
  const { t } = useI18n()

  return (
    <>
      <Alert severity="warning" className="u-mb-1-half">
        <AlertTitle>{t('AppAccounts.credentials.warning_title')}</AlertTitle>
        {t('AppAccounts.credentials.warning_text')}
      </Alert>
      <Typography variant="h5">{t('AppAccounts.credentials.title')}</Typography>
      <Box
        className="u-mt-half u-mb-1-half"
        bgcolor="background.contrast"
        border={1}
        borderColor="divider"
        borderRadius={8}
      >
        <List>
          <CopyableField
            label={t('AppAccounts.credentials.login')}
            value={credentials.login}
          />
          <CopyableField
            label={t('AppAccounts.credentials.password')}
            value={credentials.password}
          />
        </List>
      </Box>
      <AppAccountsServersWrapper />
      <div className="u-flex u-flex-justify-end u-mt-1-half">
        <Buttons
          label={t('AppAccounts.credentials.finish')}
          onClick={onFinish}
        />
      </div>
    </>
  )
}

export default AppAccountCredentials
