import { getPlayerClient } from './supabase'

// Shared leaderboard. Every method fails soft: the game falls back to this device's scores.
export function createBoard() {
  const sb = getPlayerClient()
  if (!sb) return null

  let session = null
  async function ensureSession() {
    if (session) return session
    const { data } = await sb.auth.getSession()
    if (data.session) return (session = data.session)
    const res = await sb.auth.signInAnonymously()
    if (res.error) throw res.error
    return (session = res.data.session)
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
      await ensureSession()
      const { data, error } = await sb.rpc('submit_score', {
        p_player_key: playerKey, p_name: name, p_total: total, p_done: done,
      })
      if (error) throw error
      return data
    },
  }
}
