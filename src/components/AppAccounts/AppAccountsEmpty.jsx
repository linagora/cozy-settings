import { Icon, ManageAccounts, Plus } from '@linagora/twake-icons'
import React from 'react'
import { useI18n } from 'twake-i18n'

import Avatar from 'cozy-ui/transpiled/react/Avatar'
import Buttons from 'cozy-ui/transpiled/react/Buttons'
import Empty from 'cozy-ui/transpiled/react/Empty'

const AppAccountsEmpty = ({ onCreate }) => {
  const { t } = useI18n()

  return (
    <Empty
      icon={
        <Avatar
          size={64}
          color="var(--primaryColorLight)"
          textColor="var(--primaryContrastTextColor)"
        >
          <Icon icon={ManageAccounts} size={32} />
        </Avatar>
      }
      title={t('AppAccounts.empty.title')}
      text={t('AppAccounts.empty.text')}
      componentsProps={{
        title: { variant: 'h5', gutterBottom: false },
        text: { variant: 'body2', gutterBottom: false, className: 'u-mt-half' }
      }}
    >
      <Buttons
        className="u-mt-1"
        variant="secondary"
        startIcon={<Icon icon={Plus} />}
        label={t('AppAccounts.create')}
        onClick={onCreate}
      />
    </Empty>
  )
}

export default AppAccountsEmpty
