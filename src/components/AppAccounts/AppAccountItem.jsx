import React from 'react'
import { formatLocallyDistanceToNow, useI18n } from 'twake-i18n'

import Avatar from 'cozy-ui/transpiled/react/Avatar'
import Buttons from 'cozy-ui/transpiled/react/Buttons'
import ListItem from 'cozy-ui/transpiled/react/ListItem'
import ListItemIcon from 'cozy-ui/transpiled/react/ListItemIcon'
import ListItemText from 'cozy-ui/transpiled/react/ListItemText'

import { getAppAccountInitials } from '@/components/AppAccounts/helpers'

const AppAccountItem = ({ appAccount, onRevoke }) => {
  const { t, f } = useI18n()

  const createdAt = appAccount.createdAt
    ? t('AppAccounts.item.created_at', {
        date: f(new Date(appAccount.createdAt), 'P')
      })
    : null
  const lastUsedAt = appAccount.lastUsedAt
    ? t('AppAccounts.item.last_used_at', {
        distance: formatLocallyDistanceToNow(new Date(appAccount.lastUsedAt))
      })
    : null
  const details = [createdAt, lastUsedAt].filter(Boolean).join(' · ')

  const initials = getAppAccountInitials(appAccount.name)

  return (
    <ListItem>
      <ListItemIcon>
        <Avatar size="m">{initials}</Avatar>
      </ListItemIcon>
      <ListItemText primary={appAccount.name} secondary={details} />
      <Buttons
        variant="secondary"
        size="small"
        label={t('AppAccounts.revoke.cta')}
        onClick={() => onRevoke(appAccount)}
      />
    </ListItem>
  )
}

export default AppAccountItem
