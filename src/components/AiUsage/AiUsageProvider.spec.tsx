import { act, fireEvent, render, screen } from '@testing-library/react'
import React from 'react'

import { CozyProvider, createMockClient } from 'cozy-client'
import flag from 'cozy-flags'

import { AiUsageProvider, useAiUsage } from './AiUsageProvider'

import logger from '@/lib/logger'
import {
  AI_USAGE_FLAGS,
  OPEN_SESSION,
  makeStackError,
  withWindow
} from '@/test/fixtures/aiUsage'

jest.mock('cozy-flags')
jest.mock('@/lib/logger', () => ({ error: jest.fn() }))

const mockFlag = flag as jest.MockedFunction<typeof flag>
const fetchJSON = jest.fn()

const monthAnswer = (usedPct: number): unknown =>
  withWindow(OPEN_SESSION, 'month', { used_pct: usedPct })

const Probe = (): JSX.Element => {
  const { state, refresh } = useAiUsage()
  return (
    <div>
      <p data-testid="status">{state.status}</p>
      {state.status === 'ready' && (
        <p data-testid="month">
          {Math.floor(state.usage.windows.month.usedPct)}
        </p>
      )}
      <button onClick={refresh}>refresh</button>
    </div>
  )
}

const setup = (): void => {
  const client = createMockClient({
    queries: {},
    remote: {},
    clientOptions: {},
    clientFunctions: { stackClient: { fetchJSON } }
  })
  render(
    <CozyProvider client={client}>
      <AiUsageProvider>
        <Probe />
      </AiUsageProvider>
    </CozyProvider>
  )
}

describe('AiUsageProvider', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockFlag.mockImplementation(name => AI_USAGE_FLAGS[name] as boolean)
    fetchJSON.mockReset()
  })

  it('does nothing where the deployment does not show the AI usage', () => {
    mockFlag.mockReturnValue(false)

    setup()

    expect(screen.getByTestId('status')).toHaveTextContent('disabled')
    expect(fetchJSON).not.toHaveBeenCalled()
  })

  it('reads the usage of the user as soon as it starts', async () => {
    fetchJSON.mockResolvedValueOnce(OPEN_SESSION)

    setup()

    expect(screen.getByTestId('status')).toHaveTextContent('loading')
    expect(await screen.findByText('ready')).toBeInTheDocument()
    expect(screen.getByTestId('month')).toHaveTextContent('28')
    expect(fetchJSON).toHaveBeenCalledTimes(1)
    expect(fetchJSON).toHaveBeenCalledWith('GET', '/ai/usage')
  })

  it.each([404, 503])(
    'says that the usage is unavailable when the stack answers %i',
    async status => {
      fetchJSON.mockRejectedValueOnce(makeStackError(status))

      setup()

      expect(await screen.findByText('unavailable')).toBeInTheDocument()
      expect(logger.error).not.toHaveBeenCalled()
    }
  )

  it('says that the usage cannot be read when the stack fails, and reads it again on a refresh', async () => {
    fetchJSON
      .mockRejectedValueOnce(makeStackError(500))
      .mockResolvedValueOnce(OPEN_SESSION)
    setup()

    expect(await screen.findByText('failed')).toBeInTheDocument()
    fireEvent.click(screen.getByText('refresh'))

    expect(await screen.findByText('ready')).toBeInTheDocument()
    expect(fetchJSON).toHaveBeenCalledTimes(2)
  })

  it('reads the usage again on a refresh and keeps showing the old one meanwhile', async () => {
    let answerTheRefresh: (answer: unknown) => void = () => undefined
    fetchJSON.mockResolvedValueOnce(monthAnswer(28.5)).mockReturnValueOnce(
      new Promise(resolve => {
        answerTheRefresh = resolve
      })
    )
    setup()
    expect(await screen.findByText('ready')).toBeInTheDocument()

    fireEvent.click(screen.getByText('refresh'))

    expect(screen.getByTestId('status')).toHaveTextContent('ready')
    expect(screen.getByTestId('month')).toHaveTextContent('28')
    await act(async () => {
      answerTheRefresh(monthAnswer(51.2))
      await Promise.resolve()
    })
    expect(await screen.findByText('51')).toBeInTheDocument()
  })

  it('keeps the usage that it has when a refresh fails', async () => {
    fetchJSON
      .mockResolvedValueOnce(OPEN_SESSION)
      .mockRejectedValueOnce(makeStackError(500))
    setup()
    expect(await screen.findByText('ready')).toBeInTheDocument()

    fireEvent.click(screen.getByText('refresh'))

    await act(async () => {
      await Promise.resolve()
    })
    expect(fetchJSON).toHaveBeenCalledTimes(2)
    expect(screen.getByTestId('status')).toHaveTextContent('ready')
  })

  it('says that the usage is no longer available when the stack stops giving it', async () => {
    fetchJSON
      .mockResolvedValueOnce(OPEN_SESSION)
      .mockRejectedValueOnce(makeStackError(404))
    setup()
    expect(await screen.findByText('ready')).toBeInTheDocument()

    fireEvent.click(screen.getByText('refresh'))

    expect(await screen.findByText('unavailable')).toBeInTheDocument()
  })

  it('does not ask the stack twice at once', async () => {
    fetchJSON
      .mockResolvedValueOnce(OPEN_SESSION)
      .mockReturnValueOnce(new Promise(() => undefined))
    setup()
    expect(await screen.findByText('ready')).toBeInTheDocument()

    fireEvent.click(screen.getByText('refresh'))
    fireEvent.click(screen.getByText('refresh'))

    expect(fetchJSON).toHaveBeenCalledTimes(2)
  })
})
