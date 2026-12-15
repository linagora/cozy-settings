import React from 'react'
import { useI18n } from 'twake-i18n'

import List from 'cozy-ui/transpiled/react/List'
import ListItem from 'cozy-ui/transpiled/react/ListItem'
import ListItemText from 'cozy-ui/transpiled/react/ListItemText'
import Typography from 'cozy-ui/transpiled/react/Typography'

import { getShownPercent } from './percent'

const GROUP_LABEL_KEYS = {
  mail: 'AiUsage.groups.mail',
  assistant: 'AiUsage.groups.assistant',
  scribe: 'AiUsage.groups.scribe',
  drive_indexing: 'AiUsage.groups.drive_indexing',
  chat_assistant: 'AiUsage.groups.chat_assistant',
  background: 'AiUsage.groups.background'
}

/**
 * What each service used of the month, background work included
 */
export function Breakdown({ usage }) {
  const { t } = useI18n()
  // The shares count what the organization paid too, so they add up to more
  // than the month above for a member who draws on its envelope
  const hasDrawn = usage.envelope !== null && usage.envelope.drawnUnits > 0

  return (
    <section data-testid="ai-usage-breakdown">
      <Typography variant="h4">{t('AiUsage.breakdown_title')}</Typography>
      <Typography variant="body2" color="textSecondary">
        {t('AiUsage.breakdown_hint')}
      </Typography>
      {hasDrawn && (
        <Typography variant="body2" color="textSecondary">
          {t('AiUsage.breakdown_envelope')}
        </Typography>
      )}
      <List dense>
        {usage.breakdown.map(row => (
          <ListItem key={row.group} disableGutters>
            <ListItemText primary={t(GROUP_LABEL_KEYS[row.group])} />
            <Typography>{getShownPercent(row.usedPct)}%</Typography>
          </ListItem>
        ))}
      </List>
    </section>
  )
}
