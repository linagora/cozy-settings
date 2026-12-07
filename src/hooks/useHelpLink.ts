import { useInstanceInfo } from 'cozy-client'
import flag from 'cozy-flags'

/**
 * The help page of the instance: the `cozy.help.url` flag, else the
 * `help_link` of its context
 */
export const useHelpLink = (): string | null => {
  const { context } = useInstanceInfo()

  return (flag('cozy.help.url') || context?.data?.help_link || null) as
    string | null
}
