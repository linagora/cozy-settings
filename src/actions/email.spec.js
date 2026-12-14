import { createMockClient } from 'cozy-client/dist/mock'

import createStore from '../store'
import {
  sendMessageToSupport,
  sendDeleteAccountReasonEmail,
  sendDeleteAccountByEmailOnlyEmail
} from './email'
import { cozyFetch } from './index'

jest.mock('./index', () => {
  const actions = jest.requireActual('./index')
  return {
    ...actions,
    cozyFetch: jest.fn()
  }
})

jest.mock('./domUtils', () => ({
  getStackDomain: () => 'http://cozy.tools:8080',
  getStackToken: () => 'fake-token'
}))

// The state of a job is asked for every second
const JOB_POLLING_MS = 1000

describe('send email', () => {
  beforeEach(() => {
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  // Lets the jobs of `emailCount` emails finish, without waiting for the clock
  const waitForJobs = async (sending, emailCount = 1) => {
    await jest.advanceTimersByTimeAsync(emailCount * JOB_POLLING_MS)
    return sending
  }

  const setup = () => {
    const client = createMockClient({
      uri: 'http://cozy.tools:8080'
    })
    const store = createStore(client)
    jest.spyOn(store, 'dispatch')
    return { store, client }
  }

  const setupJobCollection = client => {
    cozyFetch.mockResolvedValue({
      data: {
        attributes: {
          state: 'done'
        }
      }
    })

    const mockJobCollection = {
      create: jest.fn().mockResolvedValue({
        data: { attributes: { _id: 'job-id-0' } }
      })
    }

    client.collection = type => {
      if (type === 'io.cozy.jobs') {
        return mockJobCollection
      } else {
        throw new Error(`${type} collection is not mocked in email.spec.js`)
      }
    }

    return mockJobCollection
  }

  const expectFallbackBody = mockJobCollection =>
    expect(mockJobCollection.create).toHaveBeenCalledWith(
      'sendmail',
      expect.objectContaining({
        parts: [{ type: 'text/plain', body: 'No reason/message provided.' }]
      }),
      expect.anything()
    )

  it('should send the delete account reason email with a fallback body when no reason is given', async () => {
    const { client } = setup()
    const mockJobCollection = setupJobCollection(client)

    await waitForJobs(sendDeleteAccountReasonEmail(client, 'subject', ''))

    expectFallbackBody(mockJobCollection)
  })

  it('should send the by-email-only deletion email with a fallback body when no reason is given', async () => {
    const { client } = setup()
    const mockJobCollection = setupJobCollection(client)

    await waitForJobs(sendDeleteAccountByEmailOnlyEmail(client, 'subject', ''))

    expectFallbackBody(mockJobCollection)
  })

  it('should send an email and wait for completion', async () => {
    const { store, client } = setup()

    cozyFetch.mockResolvedValue({
      data: {
        attributes: {
          state: 'done'
        }
      }
    })

    const mockJobCollection = {
      create: jest.fn().mockResolvedValue({
        data: { attributes: { _id: 'job-id-0' } }
      })
    }

    client.collection = type => {
      if (type === 'io.cozy.jobs') {
        return mockJobCollection
      } else {
        throw new Error(`${type} collection is not mocked in email.spec.js`)
      }
    }

    const t = key => key
    const message = 'Test'
    // Two jobs are created, one to send the email to the support and one
    // to acknowledge the support request to the user
    await waitForJobs(
      store.dispatch(sendMessageToSupport(client, message, t)),
      2
    )

    expect(mockJobCollection.create).toHaveBeenCalledTimes(2)
  })
})
