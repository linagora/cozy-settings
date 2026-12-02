import React, { Fragment, useState } from 'react'

import Divider from 'cozy-ui/transpiled/react/Divider'
import List from 'cozy-ui/transpiled/react/List'
import Paper from 'cozy-ui/transpiled/react/Paper'

import AppAccountItem from '@/components/AppAccounts/AppAccountItem'
import AppAccountRevokeDialog from '@/components/AppAccounts/AppAccountRevokeDialog'
import AppAccountsEmpty from '@/components/AppAccounts/AppAccountsEmpty'

const AppAccountsList = ({ appAccounts, onCreate, onRevoked }) => {
  const [appAccountToRevoke, setAppAccountToRevoke] = useState(null)

  const handleRevoked = () => {
    setAppAccountToRevoke(null)
    onRevoked()
  }

  if (appAccounts.length === 0) {
    return <AppAccountsEmpty onCreate={onCreate} />
  }

  return (
    <>
      <Paper variant="outlined">
        <List disablePadding>
          {appAccounts.map((appAccount, index) => (
            <Fragment key={appAccount.id}>
              {index > 0 && <Divider component="li" variant="inset" />}
              <AppAccountItem
                appAccount={appAccount}
                onRevoke={setAppAccountToRevoke}
              />
            </Fragment>
          ))}
        </List>
      </Paper>
      {appAccountToRevoke !== null && (
        <AppAccountRevokeDialog
          appAccount={appAccountToRevoke}
          onClose={() => setAppAccountToRevoke(null)}
          onRevoked={handleRevoked}
        />
      )}
    </>
  )
}

export default AppAccountsList
