import React from 'react'
import { useI18n } from 'twake-i18n'

import Alert from 'cozy-ui/transpiled/react/Alert'

import { getAiUsageAlert } from './aiUsageAlert'
import { formatReset } from './formatReset'

const ALERTS = {
  'year-100': { textKey: 'AiUsage.alert_year_100', style: 'year' },
  'month-100': { textKey: 'AiUsage.alert_month_100', style: 'day' },
  'week-100': { textKey: 'AiUsage.alert_week_100', style: 'weekday' },
  'background-stopped': {
    textKey: 'AiUsage.alert_background_stopped',
    style: 'day'
  },
  'year-75': { textKey: 'AiUsage.alert_year_75', style: 'year' },
  'month-75': { textKey: 'AiUsage.alert_month_75', style: 'day' },
  'week-75': { textKey: 'AiUsage.alert_week_75', style: 'weekday' }
}

/**
 * The alert that fits what the user used, if there is one, as the storage
 * page has its own
 */
export function UsageAlert({ usage }) {
  const { t, lang } = useI18n()
  const alert = getAiUsageAlert(usage)
  if (alert === null) return null

  const { textKey, style } = ALERTS[alert.kind]
  const { date, time } = formatReset(alert.resetsAt, {
    lang,
    timeZone: usage.timezone,
    style
  })

  return (
    <Alert className="u-mb-1-half" severity={alert.severity}>
      {t(textKey, { date, time })}
    </Alert>
  )
}
