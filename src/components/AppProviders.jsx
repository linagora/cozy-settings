import React from 'react'
import { Provider, connect } from 'react-redux'
import { HashRouter } from 'react-router-dom'
import I18n from 'twake-i18n'

import { BarProvider } from 'cozy-bar'
import { CozyProvider } from 'cozy-client'
import { DataProxyProvider } from 'cozy-dataproxy-lib'
import { WebviewIntentProvider } from 'cozy-intent'
import AlertProvider from 'cozy-ui/transpiled/react/providers/Alert'
import { BreakpointsProvider } from 'cozy-ui/transpiled/react/providers/Breakpoints'
import {
  StylesProvider,
  createGenerateClassName
} from 'cozy-ui/transpiled/react/styles'
import CozyTheme from 'cozy-ui-plus/dist/providers/CozyTheme'

import { AiUsageProvider } from '@/components/AiUsage/AiUsageProvider'
import { PremiumProvider } from '@/components/Premium/PremiumProvider'
import { ROUTER_FUTURE_FLAGS } from '@/constants/router'
import { FILES_DOCTYPE, CONTACTS_DOCTYPE, APPS_DOCTYPE } from '@/doctypes'

/*
With MUI V4, it is possible to generate deterministic class names.
In the case of multiple react roots, it is necessary to disable this
feature. Since we have the cozy-bar root, we need to disable the
feature.
https://material-ui.com/styles/api/#stylesprovider
*/
const generateClassName = createGenerateClassName({
  disableGlobal: true
})

const EnhancedI18n = connect(state => {
  const { lang } = state.ui
  return { lang }
})(I18n)

const AppProviders = ({ client, store, children }) => {
  return (
    <WebviewIntentProvider>
      <StylesProvider generateClassName={generateClassName}>
        <CozyProvider client={client}>
          <Provider store={store}>
            <EnhancedI18n
              dictRequire={lang => require(`@/locales/${lang}.json`)}
            >
              <BreakpointsProvider>
                <AlertProvider>
                  <CozyTheme className="u-w-100">
                    <DataProxyProvider
                      options={{
                        doctypes: [
                          FILES_DOCTYPE,
                          CONTACTS_DOCTYPE,
                          APPS_DOCTYPE
                        ]
                      }}
                    >
                      <BarProvider>
                        <PremiumProvider>
                          <HashRouter future={ROUTER_FUTURE_FLAGS}>
                            <AiUsageProvider>{children}</AiUsageProvider>
                          </HashRouter>
                        </PremiumProvider>
                      </BarProvider>
                    </DataProxyProvider>
                  </CozyTheme>
                </AlertProvider>
              </BreakpointsProvider>
            </EnhancedI18n>
          </Provider>
        </CozyProvider>
      </StylesProvider>
    </WebviewIntentProvider>
  )
}

export { AppProviders }
