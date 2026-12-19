import { createClient } from '@supabase/supabase-js'

// Public values: the anon key is meant to be shipped to browsers (RLS protects the data).
// Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Vercel → Project → Settings → Environment Variables.
const URL = import.meta.env.VITE_SUPABASE_URL
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

export const configured = Boolean(URL && KEY)

let playerClient = null
let adminClient = null

// Players and the admin keep separate sessions so signing in as admin never
// replaces a player's anonymous session (and the other way round).
export function getPlayerClient() {
  if (!configured) return null
  return (playerClient ||= createClient(URL, KEY, { auth: { storageKey: 'isra-player-auth', persistSession: true } }))
}

export function getAdminClient() {
  if (!configured) return null
  return (adminClient ||= createClient(URL, KEY, { auth: { storageKey: 'isra-admin-auth', persistSession: true } }))
}
