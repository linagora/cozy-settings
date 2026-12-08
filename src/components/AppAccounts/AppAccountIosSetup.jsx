import React from 'react'
import { useI18n } from 'twake-i18n'

import Buttons from 'cozy-ui/transpiled/react/Buttons'
import Typography from 'cozy-ui/transpiled/react/Typography'

import AppAccountSetupLink from '@/components/AppAccounts/AppAccountSetupLink'
import AppAccountSetupQrCode from '@/components/AppAccounts/AppAccountSetupQrCode'

const AppAccountIosSetup = ({
  url,
  isLoading,
  isFailed,
  isButton,
  onRetry
}) => {
  const { t } = useI18n()

  if (isFailed) {
    return (
      <>
        <Typography variant="body1" color="error">
          {t('AppAccounts.phone_setup.error')}
        </Typography>
        <Buttons
          className="u-mt-half u-ml-0"
          variant="secondary"
          label={t('AppAccounts.retry')}
          onClick={onRetry}
        />
      </>
    )
  }

  if (isButton) {
    return (
      <AppAccountSetupLink
        title={t('AppAccounts.phone_setup.ios.button_title')}
        description={t('AppAccounts.phone_setup.ios.button_description')}
        label={t('AppAccounts.phone_setup.ios.button_label')}
        url={url}
        isLoading={isLoading}
      />
    )
  }

  return (
    <AppAccountSetupQrCode
      title={t('AppAccounts.phone_setup.ios.title')}
      description={t('AppAccounts.phone_setup.ios.description')}
      qrCodeLabel={t('AppAccounts.phone_setup.ios.qr_code_label')}
      url={url}
      copyLabel={t('AppAccounts.phone_setup.copy_link')}
      isLoading={isLoading}
    />
  )
}

export default AppAccountIosSetup
