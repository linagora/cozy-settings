import { Copy, Icon } from '@linagora/twake-icons'
import React from 'react'
import { useI18n } from 'twake-i18n'

import { copyToClipboard } from 'cozy-ui/transpiled/react/ActionsMenu/Actions/copyToClipboard'
import IconButton from 'cozy-ui/transpiled/react/IconButton'
import ListItem from 'cozy-ui/transpiled/react/ListItem'
import ListItemText from 'cozy-ui/transpiled/react/ListItemText'
import { useAlert } from 'cozy-ui/transpiled/react/providers/Alert'

const CopyableField = ({ label, value }) => {
  const { t } = useI18n()
  const { showAlert } = useAlert()

  return (
    <ListItem>
      <ListItemText
        primary={label}
        secondary={value}
        primaryTypographyProps={{ variant: 'caption' }}
        secondaryTypographyProps={{ variant: 'body1', color: 'textPrimary' }}
      />
      <IconButton
        aria-label={t('Accessibility.copy_field', { field: label })}
        onClick={() =>
          copyToClipboard().action(null, { showAlert, copyValue: value })
        }
      >
        <Icon icon={Copy} />
      </IconButton>
    </ListItem>
  )
}

export default CopyableField
