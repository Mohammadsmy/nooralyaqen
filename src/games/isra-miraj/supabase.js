import { createClient } from '@supabase/supabase-js'

// Public values: the anon key is meant to be shipped to browsers (RLS and the
// submit_score function protect the data). Env vars override the defaults.
const URL = import.meta.env.VITE_SUPABASE_URL || 'https://vmegfvckwcczgwnmopmz.supabase.co'
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZtZWdmdmNrd2Njemd3bm1vcG16Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc2OTQ5NjcsImV4cCI6MjExMzI3MDk2N30.J7sWXNHpTaaC2_w1G2B6QpM3IlYen8mmsrNc-eHzbQE'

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
