import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../src/games/isra-miraj/config.js'

// Daily Vercel cron (see vercel.json): one tiny read so the free Supabase project
// never sits idle long enough to be paused while the game is not being played.
export default async function handler(req, res) {
  const url = process.env.VITE_SUPABASE_URL || SUPABASE_URL
  const key = process.env.VITE_SUPABASE_ANON_KEY || SUPABASE_ANON_KEY
  try {
    const r = await fetch(`${url}/rest/v1/scores?select=id&limit=1`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    })
    return res.status(r.ok ? 200 : 502).json({ ok: r.ok, status: r.status })
  } catch (e) {
    return res.status(502).json({ ok: false, reason: 'unreachable' })
  }
}
