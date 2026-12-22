// Format 24h time string to 12h AM/PM
export function formatTime(timeStr) {
  if (!timeStr) return '--:--'
  const [h, m] = timeStr.split(':').map(Number)
  const ampm = h >= 12 ? 'PM' : 'AM'
  const hour = h % 12 || 12
  return `${hour}:${String(m).padStart(2, '0')} ${ampm}`
}

// Seconds → mm:ss or hh:mm:ss
export function formatCountdown(totalSeconds) {
  if (totalSeconds <= 0) return '00:00'
  const h = Math.floor(totalSeconds / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = totalSeconds % 60
  const mm = String(m).padStart(2, '0')
  const ss = String(s).padStart(2, '0')
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`
}

// The date in a time zone (default: this device's) as 'DD-MM-YYYY'.
export function dayIn(timeZone, now = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' })
    .formatToParts(now).map(x => [x.type, x.value]))
  return `${p.day}-${p.month}-${p.year}`
}

// Minutes a time zone is ahead of UTC at a given moment.
function zoneOffset(timeZone, date) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric',
  }).formatToParts(date).map(x => [x.type, Number(x.value)]))
  return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - date.getTime()) / 60000)
}

// The exact moment of a prayer. data: one day from Aladhan (times in data.meta.timezone).
export function prayerDate(data, name, addDays = 0) {
  const [D, M, Y] = data.date.gregorian.date.split('-').map(Number)
  const [h, m] = data.timings[name].split(':').map(Number)
  const wall = Date.UTC(Y, M - 1, D + addDays, h, m)
  const zone = data.meta.timezone
  const first = wall - zoneOffset(zone, new Date(wall)) * 60000
  return new Date(wall - zoneOffset(zone, new Date(first)) * 60000)   // again, for days when the clocks change
}

// Find the next upcoming prayer.
// Sunrise is shown in the timetable but is not a prayer, so it is never "next".
export function getNextPrayer(data, now = new Date()) {
  for (const name of ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha']) {
    const date = prayerDate(data, name)
    if (date > now) return { name, time: data.timings[name], date }
  }
  // All passed — next is Fajr tomorrow
  return { name: 'Fajr', time: data.timings.Fajr, date: prayerDate(data, 'Fajr', 1) }
}

// Degrees to cardinal direction
export function degreesToCardinal(deg) {
  const dirs = ['N','NE','E','SE','S','SW','W','NW']
  return dirs[Math.round(deg / 45) % 8]
}

// LocalStorage helpers
export const ls = {
  get: (key, fallback = null) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback }
    catch { return fallback }
  },
  set: (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)) }
    catch {}
  },
}

// Which part of the day it is, by today's prayer times (or the clock as a fallback).
// Drives the colour of the home page: the site's name means "light".
export function skyPhase(data, now = new Date()) {
  if (data) {
    const at = (k) => prayerDate(data, k)
    if (now < at('Fajr')) return 'isha'
    if (now < at('Sunrise')) return 'fajr'
    if (now < at('Dhuhr')) return 'morning'
    if (now < at('Asr')) return 'dhuhr'
    if (now < at('Maghrib')) return 'asr'
    if (now < at('Isha')) return 'maghrib'
    return 'isha'
  }
  const h = now.getHours() + now.getMinutes() / 60
  if (h < 4.5) return 'isha'
  if (h < 6.5) return 'fajr'
  if (h < 12) return 'morning'
  if (h < 15) return 'dhuhr'
  if (h < 17.5) return 'asr'
  if (h < 19.5) return 'maghrib'
  return 'isha'
}

export const PRAYER_NAMES = {
  Fajr:    { en: 'Fajr',    ar: 'الفجر'  },
  Sunrise: { en: 'Sunrise', ar: 'الشروق' },
  Dhuhr:   { en: 'Dhuhr',   ar: 'الظهر'  },
  Asr:     { en: 'Asr',     ar: 'العصر'  },
  Maghrib: { en: 'Maghrib', ar: 'المغرب' },
  Isha:    { en: 'Isha',    ar: 'العشاء' },
}
