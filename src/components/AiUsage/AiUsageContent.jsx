import React from 'react'
import { useI18n } from 'twake-i18n'

import Box from 'cozy-ui/transpiled/react/Box'
import Typography from 'cozy-ui/transpiled/react/Typography'

import { Breakdown } from './Breakdown'
import { UsageAlert } from './UsageAlert'
import { WindowBar } from './WindowBar'

const WINDOW_NAMES = ['session', 'week', 'month', 'year']

/**
 * What a user used of the session, the week, the month and the year, the alert
 * that fits, and the month by service
 */
export function AiUsageContent({ usage }) {
  const { t } = useI18n()

  if (usage.mode === 'off') {
    return <Typography>{t('AiUsage.not_counted')}</Typography>
  }

  return (
    <Box maxWidth={600}>
      <UsageAlert usage={usage} />
      {WINDOW_NAMES.map(name => (
        <WindowBar key={name} usage={usage} name={name} />
      ))}
      <Box className="u-mt-2">
        <Breakdown usage={usage} />
      </Box>
    </Box>
  )
}
