import { Copy, Icon } from '@linagora/twake-icons'
import { QRCodeSVG } from 'qrcode.react'
import React from 'react'

import { copyToClipboard } from 'cozy-ui/transpiled/react/ActionsMenu/Actions/copyToClipboard'
import Box from 'cozy-ui/transpiled/react/Box'
import Buttons from 'cozy-ui/transpiled/react/Buttons'
import Skeleton from 'cozy-ui/transpiled/react/Skeleton'
import Typography from 'cozy-ui/transpiled/react/Typography'
import { useAlert } from 'cozy-ui/transpiled/react/providers/Alert'
import useBreakpoints from 'cozy-ui/transpiled/react/providers/Breakpoints'
import { useCozyTheme } from 'cozy-ui/transpiled/react/providers/CozyTheme'
import { useTheme } from 'cozy-ui/transpiled/react/styles'

const QR_CODE_SIZE = 150
const QR_CODE_QUIET_ZONE = 4

const AppAccountSetupQrCode = ({
  title,
  description,
  qrCodeLabel,
  url,
  copyLabel,
  isLoading
}) => {
  const { isMobile } = useBreakpoints()
  const { showAlert } = useAlert()
  const theme = useTheme()
  const { isLight } = useCozyTheme()

  return (
    <Box
      className="u-g-1"
      display="flex"
      flexDirection={isMobile ? 'column' : 'row'}
      alignItems="flex-start"
      p={2}
      border={1}
      borderColor="divider"
      borderRadius={8}
    >
      {isLoading ? (
        <Skeleton
          className="u-flex-shrink-0"
          variant="rect"
          width={QR_CODE_SIZE}
          height={QR_CODE_SIZE}
        />
      ) : (
        // Scanners need dark modules in a light quiet zone, whatever the theme
        <QRCodeSVG
          className="u-flex-shrink-0"
          value={url}
          size={QR_CODE_SIZE}
          marginSize={isLight ? 0 : QR_CODE_QUIET_ZONE}
          fgColor={theme.palette.common.black}
          bgColor={theme.palette.common.white}
          title={qrCodeLabel}
        />
      )}
      <Box
        className="u-flex-grow-1 u-g-1"
        display="flex"
        flexDirection="column"
        alignItems="flex-start"
      >
        <Typography variant="h5">{title}</Typography>
        <Typography variant="body2">{description}</Typography>
        {copyLabel !== null && (
          <Buttons
            variant="text"
            label={copyLabel}
            startIcon={<Icon icon={Copy} />}
            disabled={isLoading}
            onClick={() =>
              copyToClipboard().action(null, { showAlert, copyValue: url })
            }
          />
        )}
      </Box>
    </Box>
  )
}

export default AppAccountSetupQrCode
