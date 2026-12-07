import { formatReset } from './formatReset'

// The wording of the banners of the quota service, which this page follows:
// "Monday, December 14 at 00:00", "January 1 at 00:00", "March 2, 2027 at 00:00"
describe('formatReset', () => {
  const paris = { timeZone: 'Europe/Paris' }

  it('gives the weekday, the day and the time of a window that ends on a Monday', () => {
    expect(
      formatReset(new Date('2026-12-13T23:00:00Z'), {
        ...paris,
        lang: 'en',
        style: 'weekday'
      })
    ).toEqual({ date: 'Monday, December 14', time: '00:00' })
  })

  it('gives the day and the time of a window that ends with the month', () => {
    expect(
      formatReset(new Date('2026-12-31T23:00:00Z'), {
        ...paris,
        lang: 'en',
        style: 'day'
      })
    ).toEqual({ date: 'January 1', time: '00:00' })
  })

  it('gives the year too when the window ends with the year', () => {
    expect(
      formatReset(new Date('2027-03-01T23:00:00Z'), {
        ...paris,
        lang: 'en',
        style: 'year'
      })
    ).toEqual({ date: 'March 2, 2027', time: '00:00' })
  })

  it('writes the date in the language of the user', () => {
    expect(
      formatReset(new Date('2026-12-13T23:00:00Z'), {
        ...paris,
        lang: 'fr',
        style: 'weekday'
      })
    ).toEqual({ date: 'lundi 14 décembre', time: '00:00' })
    expect(
      formatReset(new Date('2026-12-13T23:00:00Z'), {
        ...paris,
        lang: 'de',
        style: 'weekday'
      })
    ).toEqual({ date: 'Montag, 14. Dezember', time: '00:00' })
  })

  it('counts the day in the timezone of the answer, not in the one of the browser', () => {
    expect(
      formatReset(new Date('2026-12-13T23:00:00Z'), {
        timeZone: 'America/New_York',
        lang: 'en',
        style: 'weekday'
      })
    ).toEqual({ date: 'Sunday, December 13', time: '18:00' })
  })

  it('writes the time on 24 hours whatever the language', () => {
    expect(
      formatReset(new Date('2026-12-10T17:12:08Z'), {
        ...paris,
        lang: 'en',
        style: 'weekday'
      }).time
    ).toBe('18:12')
  })

  it('still answers when the timezone is not one that the browser knows', () => {
    const { date, time } = formatReset(new Date('2026-12-13T23:00:00Z'), {
      timeZone: 'Not/AZone',
      lang: 'en',
      style: 'weekday'
    })

    expect(date).not.toBe('')
    expect(time).not.toBe('')
  })
})
