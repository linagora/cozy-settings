/* eslint-disable react-hooks/static-components */
import {
  Ai,
  Cloud,
  CloudSync,
  ContractPermissions,
  Devices,
  Email,
  Globe,
  GraphCircle,
  Hand,
  HelpOutlined,
  Justice,
  LockScreen,
  Logout,
  ManageAccounts,
  Openwith,
  Palette,
  People
} from '@linagora/twake-icons'
import React from 'react'
import { NavLink as RouterLink } from 'react-router-dom'
import { useI18n } from 'twake-i18n'

import { useInstanceInfo } from 'cozy-client'
import { makeDiskInfos } from 'cozy-client/dist/models/instance'
import { isFlagshipApp } from 'cozy-device-helper'
import flag from 'cozy-flags'
import ListItem from 'cozy-ui/transpiled/react/ListItem'
import ListItemText from 'cozy-ui/transpiled/react/ListItemText'
import { NavDesktopDropdown } from 'cozy-ui/transpiled/react/Nav'
import Nav, {
  NavItem,
  NavIcon,
  NavText,
  genNavLinkForV6
} from 'cozy-ui/transpiled/react/Nav'
import Sidebar from 'cozy-ui/transpiled/react/Sidebar'
import Typography from 'cozy-ui/transpiled/react/Typography'

import { useAiUsage } from '@/components/AiUsage/AiUsageProvider'
import { isAiUsageEnabled } from '@/components/AiUsage/config'
import { getMonthPercent } from '@/components/AiUsage/percent'
import { isAppAccountsPageEnabled } from '@/components/AppAccounts/helpers'
import { usePremium } from '@/components/Premium/PremiumProvider'
import { routes } from '@/constants/routes'
import { useHelpLink } from '@/hooks/useHelpLink'
import { useLogout } from '@/hooks/useLogout'

export const SidebarDesktop = () => {
  const { t } = useI18n()
  const logout = useLogout()
  const { isLoaded, instance, diskUsage } = useInstanceInfo()
  const helpLink = useHelpLink()
  const { canOpenPremiumLink, premiumLink } = usePremium()

  const NavLink = genNavLinkForV6(RouterLink)
  const percent = isLoaded
    ? makeDiskInfos(diskUsage.data.used, diskUsage.data.quota).percentUsage
    : ''
  const { state: aiUsage } = useAiUsage()
  const aiUsagePercent = getMonthPercent(aiUsage)

  return (
    <Sidebar style={{ width: 360 }}>
      <Nav>
        {(isFlagshipApp() || flag('settings.flagship-mode')) && (
          <>
            <ListItem dense>
              <ListItemText
                className="u-uppercase"
                primary={t('Nav.header_flagship')}
              />
            </ListItem>
            <NavItem>
              <NavLink to={routes.lockScreen}>
                <NavIcon icon={LockScreen} />
                <NavText>{t('Nav.primary_lock_screen')}</NavText>
              </NavLink>
            </NavItem>
          </>
        )}

        <NavItem>
          <NavLink to={routes.profile}>
            <NavIcon icon={People} />
            <NavText>{t('Nav.profile')}</NavText>
          </NavLink>
        </NavItem>
        <NavItem>
          <NavLink to={routes.appearance}>
            <NavIcon icon={Palette} />
            <NavText>{t('Nav.appearance')}</NavText>
          </NavLink>
        </NavItem>
        {flag('settings.subscription') ? (
          <NavItem>
            <NavLink to={routes.subscription}>
              <NavIcon icon={Cloud} />
              <NavText>{t('Nav.primary_plan')}</NavText>
            </NavLink>
          </NavItem>
        ) : canOpenPremiumLink ? (
          <NavItem>
            <NavLink to={premiumLink} target="_blank">
              <NavIcon icon={Cloud} />
              <NavText className="u-flex-grow-1">
                {t('Nav.primary_plan')}
              </NavText>
              <NavIcon icon={Openwith} />
            </NavLink>
          </NavItem>
        ) : null}
        <NavItem>
          <NavLink to={routes.storage}>
            <NavIcon icon={GraphCircle} />
            <NavText className="u-flex-grow-1">{t('Nav.storage')}</NavText>
            {percent && (
              <NavText>
                <Typography
                  className="u-mr-half"
                  variant="body2"
                  color="textSecondary"
                >
                  {t('Nav.secondary_used', { percent })}
                </Typography>
              </NavText>
            )}
          </NavLink>
        </NavItem>
        {isAiUsageEnabled() && (
          <NavItem>
            <NavLink to={routes.aiUsage}>
              <NavIcon icon={Ai} />
              <NavText className="u-flex-grow-1">{t('Nav.ai_usage')}</NavText>
              {aiUsagePercent !== null && (
                <NavText>
                  <Typography
                    className="u-mr-half"
                    variant="body2"
                    color="textSecondary"
                  >
                    {t('Nav.secondary_used', { percent: aiUsagePercent })}
                  </Typography>
                </NavText>
              )}
            </NavLink>
          </NavItem>
        )}

        {flag('settings.migration.enabled') && (
          <NavItem>
            <NavLink to={routes.migration}>
              <NavIcon icon={CloudSync} />
              <NavText>{t('Nav.migration')}</NavText>
            </NavLink>
          </NavItem>
        )}

        <NavDesktopDropdown label={t('Nav.header_data')}>
          {flag('settings.permissions-dashboard') && (
            <NavItem>
              <NavLink to={routes.appList}>
                <NavIcon icon={Hand} />
                <NavText>{t('Nav.permissions')}</NavText>
              </NavLink>
            </NavItem>
          )}
          <NavItem>
            <NavLink to={routes.connectedDevices}>
              <NavIcon icon={Devices} />
              <NavText>{t('Nav.connected_devices')}</NavText>
            </NavLink>
          </NavItem>
          <NavItem>
            <NavLink to={routes.sessions}>
              <NavIcon icon={Globe} />
              <NavText>{t('Nav.sessions')}</NavText>
            </NavLink>
          </NavItem>
          {isAppAccountsPageEnabled() && (
            <NavItem>
              <NavLink to={routes.appAccounts}>
                <NavIcon icon={ManageAccounts} />
                <NavText>{t('Nav.app_accounts')}</NavText>
              </NavLink>
            </NavItem>
          )}
        </NavDesktopDropdown>

        <NavDesktopDropdown label={t('Nav.header_other')}>
          {helpLink && (
            <NavItem>
              <NavLink to={helpLink} target="_blank">
                <NavIcon icon={HelpOutlined} />
                <NavText className="u-flex-grow-1">
                  {t('Nav.primary_faq')}
                </NavText>
                <NavIcon icon={Openwith} />
              </NavLink>
            </NavItem>
          )}
          <NavItem>
            <NavLink to={routes.support}>
              <NavIcon icon={Email} />
              <NavText>{t('Nav.contact_support')}</NavText>
            </NavLink>
          </NavItem>
          {instance.data.legal_notice_url && (
            <NavItem>
              <NavLink to={instance.data.legal_notice_url} target="_blank">
                <NavIcon icon={Justice} />
                <NavText className="u-flex-grow-1">
                  {t('Nav.legal_notice')}
                </NavText>
                <NavIcon icon={Openwith} />
              </NavLink>
            </NavItem>
          )}
          <NavItem>
            <NavLink
              to={`https://files.cozycloud.cc/TOS${
                instance.data.tos ? `-${instance.data.tos}` : '-201711'
              }.pdf`}
              target="_blank"
            >
              <NavIcon icon={ContractPermissions} />
              <NavText className="u-flex-grow-1">
                {t('Nav.terms_of_service')}
              </NavText>
              <NavIcon icon={Openwith} />
            </NavLink>
          </NavItem>
          <NavItem onClick={() => logout()}>
            <NavLink to="" reloadDocument>
              <NavIcon icon={Logout} />
              <NavText>{t('Nav.primary_logout')}</NavText>
            </NavLink>
          </NavItem>
        </NavDesktopDropdown>
      </Nav>
    </Sidebar>
  )
}

export default SidebarDesktop
