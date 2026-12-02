import React, { useCallback, useEffect, useState } from 'react'
import { useI18n } from 'twake-i18n'

import Buttons from 'cozy-ui/transpiled/react/Buttons'
import Spinner from 'cozy-ui/transpiled/react/Spinner'
import Typography from 'cozy-ui/transpiled/react/Typography'

import AppAccountsServers from '@/components/AppAccounts/AppAccountsServers'
import { fetchAppAccountsServers } from '@/components/AppAccounts/appAccountsApi'
import logger from '@/lib/logger'

const AppAccountsServersWrapper = () => {
  const { t } = useI18n()
  const [servers, setServers] = useState({})
  const [isLoading, setIsLoading] = useState(true)
  const [isFailed, setIsFailed] = useState(false)

  const loadServers = useCallback(async () => {
    setIsLoading(true)
    try {
      setServers(await fetchAppAccountsServers())
      setIsFailed(false)
    } catch (error) {
      logger.warn(error)
      setIsFailed(true)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadServers()
  }, [loadServers])

  if (isLoading) {
    return <Spinner size="xlarge" className="u-flex u-flex-justify-center" />
  }

  if (isFailed) {
    return (
      <>
        <Typography variant="body1" color="error">
          {t('AppAccounts.servers.error')}
        </Typography>
        <Buttons
          className="u-mt-half u-ml-0"
          variant="secondary"
          label={t('AppAccounts.retry')}
          onClick={loadServers}
        />
      </>
    )
  }

  return <AppAccountsServers servers={servers} />
}

export default AppAccountsServersWrapper
