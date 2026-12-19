import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { usePageTitle } from '../hooks/usePageTitle'
import { configured, getAdminClient } from '../games/isra-miraj/supabase'

const fmt = t => (t ? new Date(t).toLocaleString('ar', { dateStyle: 'medium', timeStyle: 'short' }) : '—')
const RESET_WORD = 'حذف الكل'

// Admin page for the Isra wal Mi'raj leaderboard. The UI hides itself from non-admins,
// but the real protection is server-side: RLS lets only rows in `admins` delete.
export default function IsraMirajAdmin() {
  usePageTitle('لوحة المشرف · الإسراء والمعراج')
  const sb = getAdminClient()
  const [session, setSession] = useState(undefined)
  const [isAdmin, setIsAdmin] = useState(null)

  useEffect(() => {
    let m = document.querySelector('meta[name="robots"]')
    if (!m) { m = document.createElement('meta'); m.name = 'robots'; document.head.appendChild(m) }
    m.content = 'noindex, nofollow'
    return () => m.remove()
  }, [])

  useEffect(() => {
    if (!sb) return
    sb.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [sb])

  useEffect(() => {
    if (!sb || !session) { setIsAdmin(null); return }
    sb.rpc('is_admin').then(({ data, error }) => setIsAdmin(!error && data === true))
  }, [sb, session])

  return (
    <div dir="rtl" lang="ar" className="max-w-4xl mx-auto px-4 sm:px-6 py-10 text-right">
      <h1 className="page-title font-arabic">لوحة المشرف · الإسراء والمعراج</h1>
      <p className="page-sub">
        <Link to="/isra-miraj" className="underline underline-offset-4">العودة إلى اللعبة</Link>
      </p>
      <div className="mt-8">
        {!configured ? (
          <p className="card">لم تُضبط قاعدة البيانات بعد: أضف VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY في إعدادات Vercel.</p>
        ) : session === undefined ? (
          <p role="status">جارٍ التحميل…</p>
        ) : !session ? (
          <Login sb={sb} />
        ) : isAdmin === null ? (
          <p role="status">جارٍ التحقق من الصلاحية…</p>
        ) : !isAdmin ? (
          <div className="card">
            <p>هذا الحساب ليس حساب المشرف.</p>
            <button type="button" className="btn-secondary mt-4" onClick={() => sb.auth.signOut()}>تسجيل الخروج</button>
          </div>
        ) : (
          <Scores sb={sb} email={session.user.email} />
        )}
      </div>
    </div>
  )
}

function Login({ sb }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  async function submit(e) {
    e.preventDefault()
    setBusy(true); setErr('')
    const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    if (error) setErr('تعذّر تسجيل الدخول: تأكد من البريد وكلمة المرور.')
  }
  return (
    <form onSubmit={submit} className="card grid gap-4 max-w-md">
      <h2 className="text-xl font-bold">تسجيل دخول المشرف</h2>
      <label className="grid gap-1">
        <span>البريد الإلكتروني</span>
        <input type="email" dir="ltr" required autoComplete="username" value={email} onChange={e => setEmail(e.target.value)}
          className="min-h-12 rounded-lg border border-stone-300 dark:border-emerald-800 bg-white dark:bg-emerald-950 px-3 text-base" />
      </label>
      <label className="grid gap-1">
        <span>كلمة المرور</span>
        <input type="password" dir="ltr" required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)}
          className="min-h-12 rounded-lg border border-stone-300 dark:border-emerald-800 bg-white dark:bg-emerald-950 px-3 text-base" />
      </label>
      <button className="btn-primary" disabled={busy}>{busy ? 'جارٍ الدخول…' : 'دخول'}</button>
      <p role="alert" className="text-red-700 dark:text-red-300 min-h-6">{err}</p>
    </form>
  )
}

function Scores({ sb, email }) {
  const [rows, setRows] = useState(null)
  const [msg, setMsg] = useState('')
  const [q, setQ] = useState('')
  const [sort, setSort] = useState('total')
  const [confirmId, setConfirmId] = useState(null)
  const [resetOpen, setResetOpen] = useState(false)
  const [resetText, setResetText] = useState('')
  const [busy, setBusy] = useState(false)

  async function load() {
    const { data, error } = await sb.from('scores').select('id,name,total,done,created_at,updated_at').limit(5000)
    if (error) { setMsg('تعذّر تحميل النتائج.'); setRows([]); return }
    setRows(data)
  }
  useEffect(() => { load() }, [])
  useEffect(() => { if (!confirmId) return; const t = setTimeout(() => setConfirmId(null), 5000); return () => clearTimeout(t) }, [confirmId])

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase()
    return (rows || [])
      .filter(r => !s || r.name.toLowerCase().includes(s))
      .sort((a, b) => sort === 'total' ? b.total - a.total || new Date(a.updated_at) - new Date(b.updated_at) : new Date(b.updated_at) - new Date(a.updated_at))
  }, [rows, q, sort])

  async function del(id) {
    setBusy(true)
    // .select() returns the deleted rows: an empty list means RLS refused the delete.
    const { data, error } = await sb.from('scores').delete().eq('id', id).select('id')
    setBusy(false); setConfirmId(null)
    if (error || !data?.length) { setMsg('تعذّر الحذف.'); return }
    setRows(r => r.filter(x => x.id !== id)); setMsg('حُذفت النتيجة.')
  }
  async function reset() {
    setBusy(true)
    const { data, error } = await sb.rpc('reset_scores')
    setBusy(false); setResetOpen(false); setResetText('')
    if (error) { setMsg('تعذّر تصفير اللوحة.'); return }
    setRows([]); setMsg(`صُفّرت اللوحة (حُذفت ${data} نتيجة).`)
  }

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-stone-700 dark:text-stone-300">مسجّل الدخول: <span dir="ltr">{email}</span></p>
        <button type="button" className="btn-secondary" onClick={() => sb.auth.signOut()}>تسجيل الخروج</button>
      </div>

      <div className="flex flex-wrap gap-3 items-end">
        <label className="grid gap-1 flex-1 min-w-[12rem]">
          <span>بحث بالاسم</span>
          <input type="search" value={q} onChange={e => setQ(e.target.value)}
            className="min-h-12 rounded-lg border border-stone-300 dark:border-emerald-800 bg-white dark:bg-emerald-950 px-3 text-base" />
        </label>
        <div role="group" aria-label="الترتيب" className="flex gap-2">
          <button type="button" aria-pressed={sort === 'total'} onClick={() => setSort('total')} className={sort === 'total' ? 'btn-primary' : 'btn-secondary'}>حسب النقاط</button>
          <button type="button" aria-pressed={sort === 'date'} onClick={() => setSort('date')} className={sort === 'date' ? 'btn-primary' : 'btn-secondary'}>حسب التاريخ</button>
        </div>
      </div>

      <p role="status" className="min-h-6 text-emerald-800 dark:text-gold-200">{msg}</p>

      {rows === null ? <p role="status">جارٍ التحميل…</p> : (
        <>
          <p className="text-stone-600 dark:text-stone-300">{shown.length} من {rows.length} نتيجة</p>
          <ul className="grid gap-2">
            {shown.map((r, i) => (
              <li key={r.id} className="card !p-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="font-bold w-8 text-gold-700 dark:text-gold-300">{i + 1}</span>
                <span className="flex-1 min-w-[8rem] break-words">
                  <span className="font-semibold">{r.name}</span>
                  <span className="block text-sm text-stone-600 dark:text-stone-300">{r.done}/6 محطات · آخر تحديث {fmt(r.updated_at)}</span>
                </span>
                <span className="text-xl font-bold tabular-nums">{r.total}</span>
                {confirmId === r.id ? (
                  <span className="flex gap-2">
                    <button type="button" disabled={busy} onClick={() => del(r.id)} className="min-h-11 px-4 rounded-full bg-red-700 text-white font-semibold">تأكيد الحذف</button>
                    <button type="button" onClick={() => setConfirmId(null)} className="btn-secondary !min-h-11">إلغاء</button>
                  </span>
                ) : (
                  <button type="button" onClick={() => setConfirmId(r.id)} className="btn-secondary !min-h-11" aria-label={`حذف نتيجة ${r.name}`}>حذف</button>
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      <section className="card border-red-300 dark:border-red-900" aria-labelledby="reset-h">
        <h2 id="reset-h" className="text-lg font-bold">تصفير اللوحة</h2>
        <p className="mt-1 text-stone-700 dark:text-stone-300">يحذف كل النتائج المشتركة نهائيًا، ولا يمكن التراجع عنه. (نتائج «هذا الجهاز» في أجهزة اللاعبين لا تتأثر.)</p>
        {!resetOpen ? (
          <button type="button" className="btn-secondary mt-4" onClick={() => setResetOpen(true)}>تصفير اللوحة…</button>
        ) : (
          <div className="mt-4 grid gap-3 max-w-md">
            <label className="grid gap-1">
              <span>للتأكيد اكتب: <b>{RESET_WORD}</b></span>
              <input value={resetText} onChange={e => setResetText(e.target.value)}
                className="min-h-12 rounded-lg border border-stone-300 dark:border-emerald-800 bg-white dark:bg-emerald-950 px-3 text-base" />
            </label>
            <div className="flex gap-2">
              <button type="button" disabled={busy || resetText.trim() !== RESET_WORD} onClick={reset}
                className="min-h-12 px-5 rounded-full bg-red-700 text-white font-semibold disabled:opacity-50">حذف كل النتائج</button>
              <button type="button" className="btn-secondary" onClick={() => { setResetOpen(false); setResetText('') }}>إلغاء</button>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
