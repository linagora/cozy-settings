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
})
