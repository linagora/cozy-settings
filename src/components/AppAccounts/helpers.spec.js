import { getAppAccountInitials } from '@/components/AppAccounts/helpers'

describe('getAppAccountInitials', () => {
  it('takes the first two letters of a single-word name', () => {
    expect(getAppAccountInitials('outlook')).toBe('OU')
  })

  it('takes the first letters of the first two words', () => {
    expect(getAppAccountInitials('alpha bravo charlie')).toBe('AB')
  })

  it('counts hyphens as spaces', () => {
    expect(getAppAccountInitials('alpha - bravo')).toBe('AB')
    expect(getAppAccountInitials('alpha-bravo')).toBe('AB')
  })

  it('returns no initials for a blank name', () => {
    expect(getAppAccountInitials(' - ')).toBe('')
  })
})
