import React from 'react'
import { useI18n } from 'twake-i18n'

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

  const initials = getAppAccountInitials(appAccount.name)

  return (
    <ListItem>
      <ListItemIcon>
        <Avatar size="m">{initials}</Avatar>
      </ListItemIcon>
      <ListItemText primary={appAccount.name} secondary={createdAt} />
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
