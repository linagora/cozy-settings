import React from 'react'
import { useI18n } from 'twake-i18n'

import Stack from 'cozy-ui/transpiled/react/Stack'

import AppAccountSetupLink from '@/components/AppAccounts/AppAccountSetupLink'
import AppAccountSetupQrCode from '@/components/AppAccounts/AppAccountSetupQrCode'
import {
  TWAKE_SYNC_GOOGLE_PLAY_URL,
  TWAKE_SYNC_PLAY_STORE_URL,
  makeTwakeSyncUrl
} from '@/components/AppAccounts/helpers'

const AppAccountAndroidSetup = ({ credentials, servers, isButton }) => {
  const { t } = useI18n()
  const { login, password } = credentials

  const twakeSyncUrl = makeTwakeSyncUrl({ login, password, servers })

  if (isButton) {
    return (
      <Stack>
        <AppAccountSetupLink
          title={t('AppAccounts.phone_setup.android.install_title')}
          description={t(
            'AppAccounts.phone_setup.android.install_button_description'
          )}
          label={t('AppAccounts.phone_setup.android.install_button_label')}
          url={TWAKE_SYNC_PLAY_STORE_URL}
          isLoading={false}
        />
        <AppAccountSetupLink
          title={t('AppAccounts.phone_setup.android.open_title')}
          description={t(
            'AppAccounts.phone_setup.android.open_button_description'
          )}
          label={t('AppAccounts.phone_setup.android.open_button_label')}
          url={twakeSyncUrl}
          isLoading={false}
        />
      </Stack>
    )
  }

  return (
    <Stack>
      <AppAccountSetupQrCode
        title={t('AppAccounts.phone_setup.android.install_title')}
        description={t('AppAccounts.phone_setup.android.install_description')}
        qrCodeLabel={t('AppAccounts.phone_setup.android.install_qr_code_label')}
        url={TWAKE_SYNC_GOOGLE_PLAY_URL}
        copyLabel={t('AppAccounts.phone_setup.android.copy_google_play_link')}
        isLoading={false}
      />
      <AppAccountSetupQrCode
        title={t('AppAccounts.phone_setup.android.scan_title')}
        description={t('AppAccounts.phone_setup.android.scan_description')}
        qrCodeLabel={t('AppAccounts.phone_setup.android.scan_qr_code_label')}
        url={twakeSyncUrl}
        copyLabel={null}
        isLoading={false}
      />
    </Stack>
  )
}

export default AppAccountAndroidSetup
