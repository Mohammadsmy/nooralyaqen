-- Isra wal Mi'raj game: shared leaderboard.
-- Run once in the Supabase SQL editor (Dashboard → SQL → New query).
-- Then:
--   1. Authentication → Sign In / Providers → turn ON "Allow anonymous sign-ins".
--   2. Authentication → Users → "Add user" → create YOUR admin account (email + password).
--   3. Run the last statement in this file with your email to make that account the admin.
-- Players never write to the table directly: they call submit_score(), which
-- validates, clamps and rate-limits. Only admins can delete (enforced by RLS).

-- ───────────────────────── tables ─────────────────────────
create table if not exists public.scores (
  id          uuid primary key default gen_random_uuid(),
  owner       uuid not null references auth.users (id) on delete cascade,
  player_key  text not null check (player_key ~ '^[a-z0-9]{8,32}$'),
  name        text not null check (char_length(name) between 1 and 20),
  total       integer not null check (total between 0 and 1460),
  done        smallint not null check (done between 0 and 6),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (owner, player_key)
);
create index if not exists scores_total_idx on public.scores (total desc, updated_at);

-- One row per accepted submission, used only for rate limiting.
create table if not exists public.score_submits (
  id     bigint generated always as identity primary key,
  owner  uuid not null,
  ip     text,
  at     timestamptz not null default now()
);
create index if not exists score_submits_owner_idx on public.score_submits (owner, at desc);
create index if not exists score_submits_ip_idx    on public.score_submits (ip, at desc);

create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

-- ───────────────────────── RLS ─────────────────────────
alter table public.scores        enable row level security;
alter table public.score_submits enable row level security;
alter table public.admins        enable row level security;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- Everyone may read the board, but only the public columns (owner and player_key stay hidden).
revoke all on public.scores from anon, authenticated;
grant select (id, name, total, done, created_at, updated_at) on public.scores to anon, authenticated;
grant delete on public.scores to authenticated;

drop policy if exists "scores readable by all" on public.scores;
create policy "scores readable by all" on public.scores
  for select to anon, authenticated using (true);

drop policy if exists "only admins delete scores" on public.scores;
create policy "only admins delete scores" on public.scores
  for delete to authenticated using (public.is_admin());

-- No insert/update policies: writes happen only through submit_score().
revoke all on public.score_submits from anon, authenticated;
revoke all on public.admins        from anon, authenticated;

-- ───────────────────────── submit ─────────────────────────
-- Per-station maxima in the game: 200 + 210 + 200 + 265 + 270 + 315 = 1460.
create or replace function public.submit_score(p_player_key text, p_name text, p_total integer, p_done integer)
returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_owner uuid := auth.uid();
  v_ip    text;
  v_name  text;
  v_done  integer := least(greatest(coalesce(p_done, 0), 0), 6);
  v_total integer;
  v_id    uuid;
begin
  if v_owner is null then
    raise exception 'sign-in required' using errcode = '28000';
  end if;

  -- Name: strip control characters and markup, collapse spaces, 1–20 characters.
  v_name := regexp_replace(coalesce(p_name, ''), '[[:cntrl:]<>"''`&\\]', '', 'g');
  v_name := btrim(regexp_replace(v_name, '\s+', ' ', 'g'));
  v_name := left(v_name, 20);
  if v_name = '' then v_name := 'ضيف'; end if;

  -- Total: clamp to what the stations played can really give.
  v_total := least(greatest(coalesce(p_total, 0), 0), 1460, v_done * 315);

  if p_player_key is null or p_player_key !~ '^[a-z0-9]{8,32}$' then
    raise exception 'bad player key' using errcode = '22023';
  end if;

  -- Rate limits: one submission every 5 s per player device, 40 an hour per device,
  -- 120 an hour per IP address, and at most 12 players per device.
  v_ip := split_part(coalesce(current_setting('request.headers', true)::json ->> 'x-forwarded-for', ''), ',', 1);
  if exists (select 1 from score_submits where owner = v_owner and at > now() - interval '5 seconds') then
    raise exception 'too many submissions' using errcode = 'P0429';
  end if;
  if (select count(*) from score_submits where owner = v_owner and at > now() - interval '1 hour') >= 40 then
    raise exception 'too many submissions' using errcode = 'P0429';
  end if;
  if v_ip <> '' and (select count(*) from score_submits where ip = v_ip and at > now() - interval '1 hour') >= 120 then
    raise exception 'too many submissions' using errcode = 'P0429';
  end if;
  if not exists (select 1 from scores where owner = v_owner and player_key = p_player_key)
     and (select count(*) from scores where owner = v_owner) >= 12 then
    raise exception 'too many players on this device' using errcode = 'P0429';
  end if;

  insert into score_submits (owner, ip) values (v_owner, nullif(v_ip, ''));
  delete from score_submits where at < now() - interval '1 day';

  -- Keep the best result; the name follows the latest submission.
  insert into scores (owner, player_key, name, total, done)
  values (v_owner, p_player_key, v_name, v_total, v_done)
  on conflict (owner, player_key) do update
    set name       = excluded.name,
        total      = greatest(scores.total, excluded.total),
        done       = greatest(scores.done, excluded.done),
        updated_at = now()
  returning id into v_id;
  return v_id;
end $$;

revoke all on function public.submit_score(text, text, integer, integer) from public, anon;
grant execute on function public.submit_score(text, text, integer, integer) to authenticated;

-- ───────────────────────── admin ─────────────────────────
create or replace function public.reset_scores()
returns integer
language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  if not public.is_admin() then
    raise exception 'admins only' using errcode = '42501';
  end if;
  delete from scores where true;
  get diagnostics n = row_count;
  delete from score_submits where true;
  return n;
end $$;

revoke all on function public.reset_scores() from public, anon;
grant execute on function public.reset_scores() to authenticated;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- ───────────────────────── make yourself admin ─────────────────────────
-- Replace the email, then run this line after creating your user in step 2:
-- insert into public.admins (user_id) select id from auth.users where email = 'YOUR_EMAIL_HERE';
