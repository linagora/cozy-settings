import React from 'react'

import Box from 'cozy-ui/transpiled/react/Box'
import Buttons from 'cozy-ui/transpiled/react/Buttons'
import Typography from 'cozy-ui/transpiled/react/Typography'

const AppAccountSetupLink = ({ title, description, label, url, isLoading }) => (
  <Box p={2} border={1} borderColor="divider" borderRadius={8}>
    <Box className="u-g-1" display="flex" flexDirection="column">
      <Typography variant="h5">{title}</Typography>
      <Typography variant="body2">{description}</Typography>
      <Buttons
        variant="secondary"
        fullWidth
        component="a"
        href={url}
        label={label}
        disabled={isLoading}
      />
    </Box>
  </Box>
)

export default AppAccountSetupLink
