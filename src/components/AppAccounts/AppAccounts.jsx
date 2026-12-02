import { Icon, Plus } from '@linagora/twake-icons'
import React from 'react'
import { useMatch, useNavigate } from 'react-router-dom'
import { useI18n } from 'twake-i18n'

import Buttons from 'cozy-ui/transpiled/react/Buttons'
import Tab from 'cozy-ui/transpiled/react/Tab'
import Tabs from 'cozy-ui/transpiled/react/Tabs'
import Typography from 'cozy-ui/transpiled/react/Typography'

import AppAccountsListWrapper from '@/components/AppAccounts/AppAccountsListWrapper'
import AppAccountsServersWrapper from '@/components/AppAccounts/AppAccountsServersWrapper'
import AppAccountsSetupGuidesChip from '@/components/AppAccounts/AppAccountsSetupGuidesChip'
import Page from '@/components/Page'
import PageTitle from '@/components/PageTitle'
import { routes } from '@/constants/routes'

const AppAccounts = () => {
  const { t } = useI18n()
  const navigate = useNavigate()

  const isServersTab = useMatch(routes.appAccountsServers) !== null
  const currentTab = isServersTab
    ? routes.appAccountsServers
    : routes.appAccounts

  const handleCreate = () => {
    navigate(routes.appAccountsCreation)
  }

  return (
    <Page className="u-pb-3 u-maw-7">
      <div className="u-flex u-flex-items-center u-flex-justify-between u-flex-wrap">
        <PageTitle>{t('AppAccounts.title')}</PageTitle>
        <div className="u-flex u-flex-items-center u-mb-half">
          <AppAccountsSetupGuidesChip />
          <Buttons
            className="u-ml-1"
            startIcon={<Icon icon={Plus} />}
            label={t('AppAccounts.create')}
            onClick={handleCreate}
          />
        </div>
      </div>
      <div className="u-flex u-mt-1 u-mb-1-half">
        <Tabs
          value={currentTab}
          segmented
          onChange={(event, tab) => navigate(tab)}
        >
          <Tab
            value={routes.appAccounts}
            label={t('AppAccounts.tabs.accounts')}
          />
          <Tab
            value={routes.appAccountsServers}
            label={t('AppAccounts.tabs.servers')}
          />
        </Tabs>
      </div>
      {isServersTab ? (
        <>
          <Typography variant="h5" gutterBottom>
            {t('AppAccounts.servers.title')}
          </Typography>
          <Typography variant="body1" className="u-mb-1">
            {t('AppAccounts.servers.description')}
          </Typography>
          <AppAccountsServersWrapper />
        </>
      ) : (
        <>
          <Typography variant="h5" gutterBottom>
            {t('AppAccounts.accounts.title')}
          </Typography>
          <Typography variant="body1" className="u-mb-1">
            {t('AppAccounts.accounts.description')}
          </Typography>
          <AppAccountsListWrapper onCreate={handleCreate} />
        </>
      )}
    </Page>
  )
}

export default AppAccounts
