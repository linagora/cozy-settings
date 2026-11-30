import React from 'react'
import { useI18n } from 'twake-i18n'

import Buttons from 'cozy-ui/transpiled/react/Buttons'
import Stack from 'cozy-ui/transpiled/react/Stack'
import Typography from 'cozy-ui/transpiled/react/Typography'

const ApplicativeAccountsSection = ({ url }) => {
  const { t } = useI18n()

  return (
    <Stack spacing="m">
      <Typography variant="h5" gutterBottom>
        {t('ProfileView.applicative_accounts.title')}
      </Typography>
      <Typography variant="body1">
        {t('ProfileView.applicative_accounts.label')}
      </Typography>
      <Buttons
        variant="secondary"
        size="medium"
        className="u-mt-half"
        label={t('ProfileView.applicative_accounts.cta')}
        href={url}
        target="_blank"
        rel="noopener noreferrer"
      />
    </Stack>
  )
}

export { ApplicativeAccountsSection }
