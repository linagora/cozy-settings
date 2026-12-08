import React, { useEffect } from 'react'
import { useI18n } from 'twake-i18n'

import Box from 'cozy-ui/transpiled/react/Box'
import Buttons from 'cozy-ui/transpiled/react/Buttons'
import Spinner from 'cozy-ui/transpiled/react/Spinner'
import Typography from 'cozy-ui/transpiled/react/Typography'

import { AiUsageContent } from './AiUsageContent'
import { useAiUsage } from './AiUsageProvider'

import Page from '@/components/Page'
import PageTitle from '@/components/PageTitle'

/**
 * Page to show what the user used of their AI usage
 */
export function AiUsage() {
  const { t } = useI18n()
  const { state, refresh } = useAiUsage()

  // The usage read before is old when the page opens
  useEffect(() => {
    refresh()
  }, [refresh])

  return (
    <Page>
      <PageTitle>{t('AiUsage.title')}</PageTitle>
      {state.status === 'loading' && (
        <Spinner
          className="u-pos-fixed-s"
          middle
          size="xxlarge"
          loadingType="loading"
        />
      )}
      {state.status === 'unavailable' && (
        <Typography>{t('AiUsage.not_counted')}</Typography>
      )}
      {state.status === 'failed' && (
        <Box maxWidth={600}>
          <Typography color="error">{t('AiUsage.load_error')}</Typography>
          <Buttons
            className="u-mt-half u-ml-0"
            variant="secondary"
            label={t('AiUsage.retry')}
            onClick={refresh}
          />
        </Box>
      )}
      {state.status === 'ready' && <AiUsageContent usage={state.usage} />}
    </Page>
  )
}
