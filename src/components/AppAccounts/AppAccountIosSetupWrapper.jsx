import React, { useEffect, useState } from 'react'

import { useClient } from 'cozy-client'

import AppAccountIosSetup from '@/components/AppAccounts/AppAccountIosSetup'
import { createAppAccountProfileLink } from '@/components/AppAccounts/appAccountsApi'
import { computeProfileLinkRenewalDelay } from '@/components/AppAccounts/helpers'
import logger from '@/lib/logger'

const AppAccountIosSetupWrapper = ({ credentials, isButton }) => {
  const client = useClient()
  const [profileLink, setProfileLink] = useState(null)
  const [isFailed, setIsFailed] = useState(false)
  const [loadCount, setLoadCount] = useState(0)

  useEffect(() => {
    let isCancelled = false
    let renewalTimeout = null

    const loadProfileLink = async () => {
      try {
        const link = await createAppAccountProfileLink(client, credentials)
        if (isCancelled) {
          return
        }
        setProfileLink(link)
        const renewalDelay = computeProfileLinkRenewalDelay({
          expiresAt: link.expiresAt,
          now: Date.now()
        })
        renewalTimeout = setTimeout(loadProfileLink, renewalDelay)
      } catch (error) {
        if (isCancelled) {
          return
        }
        logger.warn(error)
        setIsFailed(true)
      }
    }

    loadProfileLink()

    return () => {
      isCancelled = true
      clearTimeout(renewalTimeout)
    }
  }, [client, credentials, loadCount])

  const handleRetry = () => {
    setProfileLink(null)
    setIsFailed(false)
    setLoadCount(count => count + 1)
  }

  return (
    <AppAccountIosSetup
      url={profileLink?.url ?? null}
      isLoading={profileLink === null}
      isFailed={isFailed}
      isButton={isButton}
      onRetry={handleRetry}
    />
  )
}

export default AppAccountIosSetupWrapper
