import React, { useState } from 'react'
import { useI18n } from 'twake-i18n'

import { useClient } from 'cozy-client'
import Buttons from 'cozy-ui/transpiled/react/Buttons'
import { ConfirmDialog } from 'cozy-ui/transpiled/react/CozyDialogs'
import { useAlert } from 'cozy-ui/transpiled/react/providers/Alert'

import { revokeAppAccount } from '@/components/AppAccounts/appAccountsApi'
import logger from '@/lib/logger'

const AppAccountRevokeDialog = ({ appAccount, onClose, onRevoked }) => {
  const { t } = useI18n()
  const client = useClient()
  const { showAlert } = useAlert()
  const [isRevoking, setIsRevoking] = useState(false)

  const handleRevoke = async () => {
    setIsRevoking(true)
    try {
      await revokeAppAccount(client, appAccount.id)
      showAlert({
        message: t('AppAccounts.revoke.success', { name: appAccount.name }),
        severity: 'success'
      })
      onRevoked()
    } catch (error) {
      logger.warn(error)
      showAlert({ message: t('AppAccounts.revoke.error'), severity: 'error' })
      setIsRevoking(false)
    }
  }

  return (
    <ConfirmDialog
      open
      title={t('AppAccounts.revoke.title', { name: appAccount.name })}
      content={t('AppAccounts.revoke.description')}
      actions={
        <>
          <Buttons
            variant="secondary"
            label={t('AppAccounts.cancel')}
            disabled={isRevoking}
            onClick={onClose}
          />
          <Buttons
            color="error"
            label={t('AppAccounts.revoke.cta')}
            busy={isRevoking}
            onClick={handleRevoke}
          />
        </>
      }
      onClose={onClose}
    />
  )
}

export default AppAccountRevokeDialog
