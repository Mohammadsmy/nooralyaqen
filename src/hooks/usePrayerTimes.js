import { useState, useEffect } from 'react'
import { aladhanApi } from '../utils/api'
import { dayIn } from '../utils/helpers'

// Today's prayer times for a place: "today" and the times are the place's own,
// whatever time zone this device is in. A new day is fetched when it begins there.
export function usePrayerTimes(lat, lon) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [day, setDay] = useState(null)   // changes when the date changes at the place

  useEffect(() => {
    if (lat == null || lon == null) return
    let stale = false
    setLoading(true)
    setError(null)
    async function load() {
      const guess = dayIn()
      let res = await aladhanApi.getPrayerTimes(lat, lon, guess)
      // The answer names the time zone: ask again if it is already another date there.
      const there = dayIn(res.data.meta.timezone)
      if (there !== guess) res = await aladhanApi.getPrayerTimes(lat, lon, there)
      return res.data
    }
    load()
      .then(d => { if (!stale) setData(d) })
      .catch(err => { if (!stale) { setData(null); setError(err.message) } })
      .finally(() => { if (!stale) setLoading(false) })
    return () => { stale = true }
  }, [lat, lon, day])

  const zone = data?.meta.timezone
  useEffect(() => {
    if (!zone) return
    const check = () => {
      const d = dayIn(zone)
      if (d !== data.date.gregorian.date) setDay(d)
    }
    const id = setInterval(check, 30000)
    return () => clearInterval(id)
  }, [zone, data])

  return { data, loading, error }
}
