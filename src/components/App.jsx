import { Sprite } from '@linagora/twake-icons'
import classNames from 'classnames'
import React from 'react'

import { BarComponent } from 'cozy-bar'
import { RealTimeQueries } from 'cozy-client'
import CozyDevtools from 'cozy-devtools'
import flag from 'cozy-flags'
import { Layout, Main, Content } from 'cozy-ui/transpiled/react/Layout'
import Alerter from 'cozy-ui/transpiled/react/deprecated/Alerter'
import useBreakpoints from 'cozy-ui/transpiled/react/providers/Breakpoints'

import { AppRouter } from './AppRouter'

import styles from '@/styles/index.styl'

import { MigrationProgressBanner } from '@/components/Migration/MigrationProgressBanner'
import SettingsRealTimeQueries from '@/components/SettingsRealTimeQueries'
import SidebarDesktop from '@/components/SidebarDesktop'
import { initFlags } from '@/lib/flags'

initFlags()

export const App = () => {
  const { isMobile, isTablet } = useBreakpoints()
  const isSmallView = isMobile || isTablet
  const isBigView = !isSmallView
  const isMigrationEnabled = flag('settings.migration.enabled')
  const isStackSearchEnabled = flag('cozy.search.stack.enabled')

  return (
    <Layout
      className={classNames({ [styles['Layout--small-view']]: isSmallView })}
    >
      <BarComponent
        appNamePrefix={null}
        searchOptions={{ enabled: true, stackSearch: isStackSearchEnabled }}
      />
      {App.renderExtra()}
      <Alerter />
      {isBigView && <SidebarDesktop />}
      <RealTimeQueries doctype="io.cozy.oauth.clients" />
      {isMigrationEnabled && (
        <RealTimeQueries doctype="io.cozy.nextcloud.migrations" />
      )}
      <SettingsRealTimeQueries />
      <Main>
        {isMigrationEnabled && <MigrationProgressBanner />}
        <Content>
          <AppRouter />
        </Content>
      </Main>
      <Sprite />
      {flag('debug') ? <CozyDevtools /> : null}
    </Layout>
  )
}

// This is to facilitate the extension of App in apps overrides
App.renderExtra = () => null

export default App
