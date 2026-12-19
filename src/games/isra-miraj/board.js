import { getPlayerClient } from './supabase'

// Shared leaderboard. Every method fails soft: the game falls back to this device's scores.
export function createBoard() {
  const sb = getPlayerClient()
  if (!sb) return null

  // A secret random key per device: it owns this device's rows, so nobody else
  // can overwrite them. Kept in localStorage, never shown or sent anywhere else.
  function deviceKey() {
    const K = 'isra-device-key'
    let k = ''
    try { k = localStorage.getItem(K) || '' } catch {}
    if (!/^[a-z0-9]{16,40}$/.test(k)) {
      k = Array.from(crypto.getRandomValues(new Uint8Array(24)), b => (b % 36).toString(36)).join('')
      try { localStorage.setItem(K, k) } catch {}
    }
    return k
  }

  return {
    async top(limit = 20) {
      const { data, error } = await sb
        .from('scores')
        .select('id,name,total,done,updated_at')
        .order('total', { ascending: false })
        .order('updated_at', { ascending: true })
        .limit(limit)
      if (error) throw error
      return data
    },
    // Returns the row id, or throws (error.code 'P0429' = rate limited).
    async submit({ playerKey, name, total, done }) {
      const { data, error } = await sb.rpc('submit_score', {
        p_device: deviceKey(), p_player_key: playerKey, p_name: name, p_total: total, p_done: done,
      })
      if (error) throw error
      return data
    },
  }
}
