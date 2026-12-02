import React, { useState } from 'react'
import { useI18n } from 'twake-i18n'

import Buttons from 'cozy-ui/transpiled/react/Buttons'
import TextField from 'cozy-ui/transpiled/react/TextField'
import { useAlert } from 'cozy-ui/transpiled/react/providers/Alert'

import { createAppAccount } from '@/components/AppAccounts/appAccountsApi'
import logger from '@/lib/logger'

const AppAccountNameForm = ({ onCancel, onCreated }) => {
  const { t } = useI18n()
  const { showAlert } = useAlert()
  const [name, setName] = useState('')
  const [isCreating, setIsCreating] = useState(false)

  const trimmedName = name.trim()

  const handleSubmit = async event => {
    event.preventDefault()
    setIsCreating(true)
    try {
      const credentials = await createAppAccount(trimmedName)
      onCreated(credentials)
    } catch (error) {
      logger.warn(error)
      const message =
        error.status === 409
          ? t('AppAccounts.creation.limit_error')
          : t('AppAccounts.creation.error')
      showAlert({ message, severity: 'error' })
      setIsCreating(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <TextField
        variant="outlined"
        fullWidth
        autoFocus
        label={t('AppAccounts.creation.name_label')}
        helperText={t('AppAccounts.creation.name_helper')}
        value={name}
        onChange={event => setName(event.target.value)}
      />
      <div className="u-flex u-flex-justify-end u-mt-1">
        <Buttons
          variant="secondary"
          label={t('AppAccounts.cancel')}
          disabled={isCreating}
          onClick={onCancel}
        />
        <Buttons
          type="submit"
          className="u-ml-half"
          label={t('AppAccounts.creation.submit')}
          disabled={trimmedName === ''}
          busy={isCreating}
        />
      </div>
    </form>
  )
}

export default AppAccountNameForm
