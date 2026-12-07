import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react'

import { useClient } from 'cozy-client'

import { AiUsage, fetchAiUsage } from './aiUsageApi'
import { isAiUsageEnabled } from './config'

import logger from '@/lib/logger'

export type AiUsageState =
  /** The deployment does not show the AI usage */
  | { status: 'disabled' }
  | { status: 'loading' }
  | { status: 'ready'; usage: AiUsage }
  /** The stack has no usage to give on this deployment */
  | { status: 'unavailable' }
  /** The usage could not be read, and can be again */
  | { status: 'failed' }

export interface AiUsageContextValue {
  state: AiUsageState
  /**
   * Reads the usage again, keeping the old one on screen until the new one
   * comes. It starts again what failed.
   */
  refresh: () => void
}

// An event handler: it has nothing to answer
function doNothing(): void {
  return undefined
}

function logUnexpectedFailure(error: unknown): void {
  logger.error('AI usage: an unexpected failure', error)
}

const DISABLED: AiUsageContextValue = {
  state: { status: 'disabled' },
  refresh: doNothing
}

export const AiUsageContext = createContext<AiUsageContextValue>(DISABLED)

export function useAiUsage(): AiUsageContextValue {
  return useContext(AiUsageContext)
}

/**
 * Holds the AI usage of the user for the pages that show it. It reads the
 * usage from the stack as soon as it is mounted, where the deployment shows
 * the AI usage.
 */
export function AiUsageProvider({
  children
}: {
  children: React.ReactNode
}): JSX.Element {
  const client = useClient()
  const isEnabled = isAiUsageEnabled()

  const [state, setState] = useState<AiUsageState>({
    status: isEnabled ? 'loading' : 'disabled'
  })
  const isFetching = useRef(false)

  const load = useCallback(async (): Promise<void> => {
    if (isFetching.current) return
    if (client === null) {
      setState({ status: 'failed' })
      return
    }

    isFetching.current = true
    setState(current =>
      current.status === 'ready' ? current : { status: 'loading' }
    )
    const result = await fetchAiUsage(client)
    isFetching.current = false

    if (result.ok) {
      setState({ status: 'ready', usage: result.usage })
    } else if (result.reason === 'unavailable') {
      setState({ status: 'unavailable' })
    } else {
      // A refresh that fails leaves the usage that was read before
      setState(current =>
        current.status === 'ready' ? current : { status: 'failed' }
      )
    }
  }, [client])

  const refresh = useCallback((): void => {
    load().catch(logUnexpectedFailure)
  }, [load])

  useEffect(() => {
    if (isEnabled) refresh()
  }, [isEnabled, refresh])

  const value = useMemo<AiUsageContextValue>(
    () => (isEnabled ? { state, refresh } : DISABLED),
    [isEnabled, state, refresh]
  )

  return (
    <AiUsageContext.Provider value={value}>{children}</AiUsageContext.Provider>
  )
}
