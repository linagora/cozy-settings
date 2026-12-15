/**
 * How much of the date to say: the weekday for a window that ends within a
 * week, the year for the one that ends in one.
 */
export type ResetStyle = 'weekday' | 'day' | 'year'

export interface FormatResetOptions {
  /** The language of the user */
  lang: string
  /** The IANA timezone in which the quota service counts the windows */
  timeZone: string
  style: ResetStyle
}

export interface FormattedReset {
  date: string
  time: string
}

const DATE_FORMATS: Record<ResetStyle, Intl.DateTimeFormatOptions> = {
  weekday: { weekday: 'long', month: 'long', day: 'numeric' },
  day: { month: 'long', day: 'numeric' },
  year: { year: 'numeric', month: 'long', day: 'numeric' }
}

function makeFormatter(
  lang: string,
  timeZone: string,
  format: Intl.DateTimeFormatOptions
): Intl.DateTimeFormat {
  try {
    return new Intl.DateTimeFormat(lang, { ...format, timeZone })
  } catch {
    // A timezone that the browser does not know: the answer still reads
    return new Intl.DateTimeFormat(lang, format)
  }
}

/**
 * Writes when a window ends, in the timezone in which the quota service
 * counts it. The date and the time are apart so that each language puts
 * them in its own sentence.
 */
export function formatReset(
  date: Date,
  { lang, timeZone, style }: FormatResetOptions
): FormattedReset {
  return {
    date: makeFormatter(lang, timeZone, DATE_FORMATS[style]).format(date),
    time: makeFormatter(lang, timeZone, {
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23'
    }).format(date)
  }
}
