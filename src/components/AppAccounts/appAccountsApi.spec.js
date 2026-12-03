import { fetchAppAccounts } from '@/components/AppAccounts/appAccountsApi'

describe('fetchAppAccounts', () => {
  it('names an account after its uid when it has no name', async () => {
    const client = {
      stackClient: {
        fetchJSON: jest.fn().mockResolvedValue([{ uid: 'alice_c12345678' }])
      }
    }

    expect(await fetchAppAccounts(client)).toEqual([
      { id: 'alice_c12345678', name: 'alice_c12345678', createdAt: null }
    ])
  })

  it('reads the creation date of an account', async () => {
    const client = {
      stackClient: {
        fetchJSON: jest.fn().mockResolvedValue([
          {
            uid: 'alice_c12345678',
            name: 'Phone',
            createdAt: '2026-10-02T08:14:47.000Z'
          }
        ])
      }
    }

    expect(await fetchAppAccounts(client)).toEqual([
      {
        id: 'alice_c12345678',
        name: 'Phone',
        createdAt: '2026-10-02T08:14:47.000Z'
      }
    ])
  })
})
