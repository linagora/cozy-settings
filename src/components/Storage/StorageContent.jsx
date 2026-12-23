import { Icon, CloudRainbow } from '@linagora/twake-icons'
import React from 'react'
import { useI18n } from 'twake-i18n'

import { useInstanceInfo } from 'cozy-client'
import Alert from 'cozy-ui/transpiled/react/Alert'
import Avatar from 'cozy-ui/transpiled/react/Avatar'
import Box from 'cozy-ui/transpiled/react/Box'
import LinearProgress from 'cozy-ui/transpiled/react/LinearProgress'
import Typography from 'cozy-ui/transpiled/react/Typography'
import { useBreakpoints } from 'cozy-ui/transpiled/react/providers/Breakpoints'

import { PremiumLink } from '@/components/Premium/PremiumLink'

const StorageContent = () => {
  const { isMobile } = useBreakpoints()
  const { t } = useI18n()
  const { storage } = useInstanceInfo()
  const { humanDiskUsage, humanDiskQuota, humanSpaceAvailable, percentUsage } =
    storage
  const hasLimit = humanDiskQuota !== undefined
  const showQuotaAlert = parseInt(percentUsage) > 75

  return (
    <Box
      className="u-flex u-flex-column u-flex-items-center u-mh-auto u-mv-0"
      maxWidth={600}
    >
      <Avatar size={100} color="var(--defaultBackgroundColor)">
        <Icon icon={CloudRainbow} size={48} />
      </Avatar>
      <Typography className="u-mt-1-half u-mb-2" variant="h3" align="center">
        {t('StorageView.storage_title')}
      </Typography>
      <Box
        className="u-w-100 u-flex u-flex-justify-between u-flex-items-baseline"
        flexDirection={isMobile ? 'column' : 'row'}
      >
        <div>
          <Typography variant="h2" display="inline">
            {t('StorageView.storage_used', { humanDiskUsage })}
          </Typography>
          <Typography display="inline">
            {hasLimit
              ? t('StorageView.storage_total', { humanDiskQuota })
              : t('StorageView.storage_total_no_limit')}
          </Typography>
        </div>
        {hasLimit && (
          <Typography display="inline">
            {t('StorageView.storage_available', {
              spaceAvailable: humanSpaceAvailable
            })}
          </Typography>
        )}
      </Box>
      {hasLimit && (
        <LinearProgress
          className="u-mv-half u-w-100 u-h-half u-bdrs-6"
          variant="determinate"
          value={Math.min(parseInt(percentUsage), 100)}
        />
      )}

      {showQuotaAlert && (
        <Alert className="u-mt-half" severity="warning">
          {t('StorageView.storage_warning')}
        </Alert>
      )}

      <PremiumLink
        className="u-mt-2"
        label={t('StorageView.see_offer')}
        fullWidth={false}
      />
    </Box>
  )
}

export default StorageContent
