import React from 'react'
import { useI18n } from 'twake-i18n'

import Box from 'cozy-ui/transpiled/react/Box'
import LinearProgress from 'cozy-ui/transpiled/react/LinearProgress'
import Typography from 'cozy-ui/transpiled/react/Typography'

import { formatReset } from './formatReset'
import { getShownPercent } from './percent'

const BARS = {
  session: {
    labelKey: 'AiUsage.windows.session',
    resetsKey: 'AiUsage.resets_session',
    style: 'weekday'
  },
  week: {
    labelKey: 'AiUsage.windows.week',
    resetsKey: 'AiUsage.resets_week',
    style: 'weekday'
  },
  month: {
    labelKey: 'AiUsage.windows.month',
    resetsKey: 'AiUsage.resets_month',
    style: 'day'
  },
  year: {
    labelKey: 'AiUsage.windows.year',
    resetsKey: 'AiUsage.resets_year',
    style: 'year'
  }
}

/**
 * What a window used, as a bar with the percent used and when the window
 * resets
 */
export function WindowBar({ usage, name }) {
  const { t, lang } = useI18n()
  const { labelKey, resetsKey, style } = BARS[name]
  const usageWindow = usage.windows[name]
  const percent = getShownPercent(usageWindow.usedPct)
  // The bar stops when it is full, the percent beside it does not
  const filled = Math.min(100, percent)
  const label = t(labelKey)

  let resets = null
  if (usageWindow.resetsAt) {
    const { date, time } = formatReset(usageWindow.resetsAt, {
      lang,
      timeZone: usage.timezone,
      style
    })
    resets = t(resetsKey, { date, time })
  } else if (name === 'session') {
    resets = t('AiUsage.session_idle')
  }

  return (
    <div className="u-mb-1-half" data-testid={`ai-usage-${name}`}>
      <Box className="u-flex u-flex-justify-between u-flex-items-baseline">
        <Typography variant="h5">{label}</Typography>
        <Typography>{t('Nav.secondary_used', { percent })}</Typography>
      </Box>
      <LinearProgress
        className="u-mv-half u-w-100 u-h-half u-bdrs-6"
        variant="determinate"
        value={filled}
        aria-label={label}
      />
      {resets && (
        <Typography variant="body2" color="textSecondary">
          {resets}
        </Typography>
      )}
    </div>
  )
}
