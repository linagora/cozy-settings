import { Icon, Previous } from '@linagora/twake-icons'
import React, { useState } from 'react'
import { Navigate, useMatch, useNavigate } from 'react-router-dom'
import { useI18n } from 'twake-i18n'

import Buttons from 'cozy-ui/transpiled/react/Buttons'
import Spinner from 'cozy-ui/transpiled/react/Spinner'
import Typography from 'cozy-ui/transpiled/react/Typography'
import useBreakpoints from 'cozy-ui/transpiled/react/providers/Breakpoints'

import AppAccountCredentials from '@/components/AppAccounts/AppAccountCredentials'
import AppAccountNameForm from '@/components/AppAccounts/AppAccountNameForm'
import AppAccountsSetupGuidesChip from '@/components/AppAccounts/AppAccountsSetupGuidesChip'
import AuthentificationModal from '@/components/Email/AuthentificationModal'
import Page from '@/components/Page'
import PageTitle from '@/components/PageTitle'
import { routes } from '@/constants/routes'
import { useHasPassword } from '@/hooks/useHasPassword'

const AppAccountCreation = () => {
  const { t } = useI18n()
  const navigate = useNavigate()
  const { isDesktop } = useBreakpoints()
  const { hasPassword, isComputing } = useHasPassword()
  const [isIdentityConfirmed, setIsIdentityConfirmed] = useState(false)
  const [credentials, setCredentials] = useState(null)

  const isIdentityConfirmationNeeded = hasPassword && !isIdentityConfirmed
  const isCredentialsStep = useMatch(routes.appAccountsCredentials) !== null

  const handleBack = () => {
    navigate(routes.appAccounts)
  }

  const handleCreated = createdCredentials => {
    setCredentials(createdCredentials)
    navigate(routes.appAccountsCredentials, { replace: true })
  }

  if (isCredentialsStep && credentials === null) {
    return <Navigate to={routes.appAccounts} replace />
  }

  if (isComputing) {
    return <Spinner size="xxlarge" middle />
  }

  return (
    <Page className="u-pb-3 u-maw-7">
      <div className="u-flex u-flex-items-center u-flex-justify-between u-mb-1">
        {isDesktop && (
          <Buttons
            variant="text"
            startIcon={<Icon icon={Previous} />}
            label={t('AppAccounts.back')}
            onClick={handleBack}
          />
        )}
        <AppAccountsSetupGuidesChip />
      </div>
      <PageTitle backButtonPath={routes.appAccounts}>
        {t('AppAccounts.creation.title')}
      </PageTitle>
      <Typography variant="body1" className="u-mb-1-half">
        {isCredentialsStep
          ? t('AppAccounts.credentials.description')
          : t('AppAccounts.creation.description')}
      </Typography>
      {isCredentialsStep ? (
        <AppAccountCredentials
          credentials={credentials}
          onFinish={handleBack}
        />
      ) : (
        <AppAccountNameForm onCancel={handleBack} onCreated={handleCreated} />
      )}
      {isIdentityConfirmationNeeded && (
        <AuthentificationModal
          onClose={handleBack}
          onSuccess={() => setIsIdentityConfirmed(true)}
        />
      )}
    </Page>
  )
}

export default AppAccountCreation
