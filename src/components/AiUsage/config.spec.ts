import flag from 'cozy-flags'

import { isAiUsageEnabled } from './config'

jest.mock('cozy-flags')

const mockFlag = flag as jest.MockedFunction<typeof flag>

describe('isAiUsageEnabled', () => {
  it('is on where the deployment sets the flag', () => {
    mockFlag.mockImplementation(name => name === 'settings.ai-usage.enabled')

    expect(isAiUsageEnabled()).toBe(true)
  })

  it('is off where the flag is off', () => {
    mockFlag.mockReturnValue(false)

    expect(isAiUsageEnabled()).toBe(false)
  })

  it('is off where only the other flags are on', () => {
    mockFlag.mockImplementation(name => name !== 'settings.ai-usage.enabled')

    expect(isAiUsageEnabled()).toBe(false)
  })
})
