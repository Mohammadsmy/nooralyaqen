import { createClient } from '@supabase/supabase-js'

import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config'

// Env vars override the shared defaults.
const URL = import.meta.env.VITE_SUPABASE_URL || SUPABASE_URL
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || SUPABASE_ANON_KEY

export const configured = Boolean(URL && KEY)

let playerClient = null
let adminClient = null

// Players and the admin keep separate sessions so signing in as admin on a phone
// never mixes with the game's own requests.
export function getPlayerClient() {
  if (!configured) return null
  return (playerClient ||= createClient(URL, KEY, { auth: { storageKey: 'isra-player-auth', persistSession: false, autoRefreshToken: false } }))
}

export function getAdminClient() {
  if (!configured) return null
  return (adminClient ||= createClient(URL, KEY, { auth: { storageKey: 'isra-admin-auth', persistSession: true } }))
}
