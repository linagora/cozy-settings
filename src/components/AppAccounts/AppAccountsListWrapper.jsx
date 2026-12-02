import React, { useCallback, useEffect, useState } from 'react'
import { useI18n } from 'twake-i18n'

import { useClient } from 'cozy-client'
import Buttons from 'cozy-ui/transpiled/react/Buttons'
import Spinner from 'cozy-ui/transpiled/react/Spinner'
import Typography from 'cozy-ui/transpiled/react/Typography'

import AppAccountsList from '@/components/AppAccounts/AppAccountsList'
import { fetchAppAccounts } from '@/components/AppAccounts/appAccountsApi'
import logger from '@/lib/logger'

const AppAccountsListWrapper = ({ onCreate }) => {
  const { t } = useI18n()
  const client = useClient()
  const [appAccounts, setAppAccounts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isFailed, setIsFailed] = useState(false)

  const loadAppAccounts = useCallback(async () => {
    try {
      setAppAccounts(await fetchAppAccounts(client))
      setIsFailed(false)
    } catch (error) {
      logger.warn(error)
      setIsFailed(true)
    } finally {
      setIsLoading(false)
    }
  }, [client])

  useEffect(() => {
    loadAppAccounts()
  }, [loadAppAccounts])

  const handleRetry = () => {
    setIsLoading(true)
    loadAppAccounts()
  }

  if (isLoading) {
    return <Spinner size="xlarge" className="u-flex u-flex-justify-center" />
  }

  if (isFailed) {
    return (
      <>
        <Typography variant="body1" color="error">
          {t('AppAccounts.list_error')}
        </Typography>
        <Buttons
          className="u-mt-half u-ml-0"
          variant="secondary"
          label={t('AppAccounts.retry')}
          onClick={handleRetry}
        />
      </>
    )
  }

  return (
    <AppAccountsList
      appAccounts={appAccounts}
      onCreate={onCreate}
      onRevoked={loadAppAccounts}
    />
  )
}

export default AppAccountsListWrapper
