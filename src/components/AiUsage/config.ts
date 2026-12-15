import flag from 'cozy-flags'

/**
 * Whether the deployment shows the AI usage in Settings, which it says with
 * the flag `settings.ai-usage.enabled`.
 */
export function isAiUsageEnabled(): boolean {
  return Boolean(flag('settings.ai-usage.enabled'))
}
