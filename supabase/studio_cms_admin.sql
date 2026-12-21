-- ============================================================================
-- DYLTEC GAMES — Studio Website CMS, Web Shop Lookup & Secure Admin Panel SQL
-- Run this ONCE in your Supabase SQL Editor (after `ASCENSION-OF-GODS/supabase/schema.sql`).
--
-- Security Architecture:
--   - Uses ONLY public Publishable Key + Supabase Auth Admin Login (NEVER exposes sb_secret!).
--   - All sensitive player searches, inbox gifts, promo codes & posts are guarded by
--     `public.is_dyltec_admin()` directly inside PostgreSQL RLS & SECURITY DEFINER RPCs.
-- ============================================================================

-- 1) Authorized DYLTEC Games Studio Administrators
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null default 'owner', -- 'owner' | 'editor' | 'support'
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

drop policy if exists "Admins view own admin row" on public.admin_users;
create policy "Admins view own admin row" on public.admin_users
  for select using (auth.uid() = user_id);

-- Helper function: true ONLY when the signed-in JWT belongs to an authorized studio admin
create or replace function public.is_dyltec_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = auth.uid()
  );
$$;

-- 2) Dynamic Studio Games Catalog (powers Home + future DYLTEC Games titles!)
create table if not exists public.studio_games (
  slug text primary key,
  title text not null,
  tagline_es text not null default '',
  tagline_en text not null default '',
  status text not null default 'in_development', -- 'live' | 'beta' | 'in_development' | 'coming_soon'
  platforms text[] not null default array['Android', 'Web', 'PC'],
  play_store_url text default '',
  steam_url text default '',
  epic_url text default '',
  featured boolean not null default false,
  sort_order integer not null default 10,
  updated_at timestamptz not null default now()
);

alter table public.studio_games enable row level security;

drop policy if exists "Public reads studio games" on public.studio_games;
create policy "Public reads studio games" on public.studio_games
  for select using (true);

drop policy if exists "Admins manage studio games" on public.studio_games;
create policy "Admins manage studio games" on public.studio_games
  for all using (public.is_dyltec_admin()) with check (public.is_dyltec_admin());

-- Seed Ascension of Gods if not present
insert into public.studio_games (slug, title, tagline_es, tagline_en, status, platforms, featured, sort_order)
values (
  'ascension-of-gods',
  'ASCENSION OF GODS',
  'Action-RPG roguelike 3D de combate bullet hell con 10 Dioses míticos, 84 armas, mascotas y Torre Infinita.',
  'Low-poly 3D bullet-hell action roguelike featuring 10 mythic Gods, 84 weapons, companions, and Infinite Tower.',
  'beta',
  array['Android', 'Web', 'Steam (Soon)', 'Epic (Soon)'],
  true,
  1
)
on conflict (slug) do nothing;

-- 3) Studio News, Devlogs & Patch Notes (bilingual ES/EN — live on Home & Game Pages!)
create table if not exists public.studio_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  game_slug text not null default 'studio', -- 'studio' | 'ascension-of-gods' | future game slugs
  category text not null default 'devlog',  -- 'news' | 'patch_notes' | 'devlog' | 'event'
  title_es text not null,
  title_en text not null,
  summary_es text not null default '',
  summary_en text not null default '',
  body_es text not null default '',
  body_en text not null default '',
  published boolean not null default true,
  published_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_studio_posts_pub on public.studio_posts (published, published_at desc);

alter table public.studio_posts enable row level security;

drop policy if exists "Public reads published posts" on public.studio_posts;
create policy "Public reads published posts" on public.studio_posts
  for select using (published = true or public.is_dyltec_admin());

drop policy if exists "Admins manage studio posts" on public.studio_posts;
create policy "Admins manage studio posts" on public.studio_posts
  for all using (public.is_dyltec_admin()) with check (public.is_dyltec_admin());

-- 4) Google Play Mandatory Account & Data Deletion Requests
create table if not exists public.account_deletion_requests (
  id uuid primary key default gen_random_uuid(),
  ticket_code text not null unique,
  player_code text not null,
  email text not null,
  reason text default '',
  status text not null default 'pending', -- 'pending' | 'processing' | 'completed' | 'rejected'
  admin_notes text default '',
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

alter table public.account_deletion_requests enable row level security;

drop policy if exists "Anyone can submit deletion request" on public.account_deletion_requests;
create policy "Anyone can submit deletion request" on public.account_deletion_requests
  for insert with check (true);

drop policy if exists "Admins view & update deletion requests" on public.account_deletion_requests;
create policy "Admins view & update deletion requests" on public.account_deletion_requests
  for all using (public.is_dyltec_admin()) with check (public.is_dyltec_admin());

-- ============================================================================
-- SECURE PUBLIC & ADMIN RPC FUNCTIONS
-- ============================================================================

-- Public Web Shop lookup: confirms Player ID exists without exposing private data
create or replace function public.public_verify_player_code(p_player_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_clean text := upper(trim(coalesce(p_player_code, '')));
  v_profile record;
  v_save record;
begin
  if v_clean = '' then
    return jsonb_build_object('found', false);
  end if;

  select user_id, player_code, display_name into v_profile
  from public.player_profiles
  where upper(player_code) = v_clean
  limit 1;

  if found then
    return jsonb_build_object(
      'found', true,
      'player_code', v_profile.player_code,
      'display_name', v_profile.display_name
    );
  end if;

  -- Fallback: check directly inside player_saves JSON metadata (for guests before profile row insert)
  select user_id, save_data->'meta'->>'playerId' as pcode into v_save
  from public.player_saves
  where upper(save_data->'meta'->>'playerId') = v_clean
  limit 1;

  if found then
    return jsonb_build_object(
      'found', true,
      'player_code', v_save.pcode,
      'display_name', 'Héroe del Panteón'
    );
  end if;

  return jsonb_build_object('found', false);
end;
$$;

grant execute on function public.public_verify_player_code(text) to anon, authenticated;

-- Admin Dashboard Overview Metrics
create or replace function public.admin_get_dashboard_stats()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_players integer;
  v_receipts integer;
  v_revenue_cents bigint;
  v_unclaimed_gifts integer;
  v_posts integer;
  v_pending_deletions integer;
  v_active_promos integer;
begin
  if not public.is_dyltec_admin() then
    raise exception 'Forbidden: Admin access required';
  end if;

  select count(*) into v_players from public.player_saves;
  select count(*), coalesce(sum(amount_cents), 0) into v_receipts, v_revenue_cents
    from public.purchase_receipts where status = 'verified';
  select count(*) into v_unclaimed_gifts from public.player_inbox where claimed = false;
  select count(*) into v_posts from public.studio_posts where published = true;
  select count(*) into v_pending_deletions from public.account_deletion_requests where status = 'pending';
  select count(*) into v_active_promos from public.promo_codes where active = true;

  return jsonb_build_object(
    'total_players', v_players,
    'verified_purchases', v_receipts,
    'revenue_cents', v_revenue_cents,
    'unclaimed_gifts', v_unclaimed_gifts,
    'published_posts', v_posts,
    'pending_deletions', v_pending_deletions,
    'active_promos', v_active_promos
  );
end;
$$;

grant execute on function public.admin_get_dashboard_stats() to authenticated;

-- Admin Player Search (by AOG-XXXX-XXXX, email, or recent saves)
create or replace function public.admin_search_players(p_query text default '')
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_q text := upper(trim(coalesce(p_query, '')));
  v_rows jsonb;
begin
  if not public.is_dyltec_admin() then
    raise exception 'Forbidden: Admin access required';
  end if;

  select coalesce(jsonb_agg(row_obj), '[]'::jsonb) into v_rows
  from (
    select jsonb_build_object(
      'user_id', s.user_id,
      'player_code', coalesce(p.player_code, s.save_data->'meta'->>'playerId', 'AOG-UNKNOWN'),
      'display_name', coalesce(p.display_name, s.save_data->'meta'->>'accountEmail', 'Invitado'),
      'auth_mode', coalesce(s.save_data->'meta'->>'authMode', 'guest'),
      'essence', coalesce((s.save_data->>'essence')::integer, 0),
      'runs_played', coalesce((s.save_data->'stats'->>'runsPlayed')::integer, 0),
      'victories', coalesce((s.save_data->'stats'->>'victories')::integer, 0),
      'remove_ads', coalesce((s.entitlements->>'removeAds')::boolean, false),
      'save_revision', s.save_revision,
      'updated_at', s.updated_at,
      'unclaimed_inbox', (select count(*) from public.player_inbox i where i.user_id = s.user_id and i.claimed = false)
    ) as row_obj
    from public.player_saves s
    left join public.player_profiles p on p.user_id = s.user_id
    where v_q = ''
       or upper(coalesce(p.player_code, s.save_data->'meta'->>'playerId', '')) like '%' || v_q || '%'
       or upper(coalesce(p.display_name, '')) like '%' || v_q || '%'
       or upper(coalesce(s.save_data->'meta'->>'accountEmail', '')) like '%' || v_q || '%'
    order by s.updated_at desc
    limit 40
  ) sub;

  return v_rows;
end;
$$;

grant execute on function public.admin_search_players(text) to authenticated;

-- Admin Send Gift directly to a player's in-game Inbox (`player_inbox`)!
create or replace function public.admin_send_inbox_gift(
  p_player_code text,
  p_title text,
  p_description text,
  p_reward_payload jsonb,
  p_source text default 'support'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_clean text := upper(trim(coalesce(p_player_code, '')));
  v_uid uuid;
  v_inbox_id uuid;
begin
  if not public.is_dyltec_admin() then
    raise exception 'Forbidden: Admin access required';
  end if;

  select user_id into v_uid from public.player_profiles where upper(player_code) = v_clean limit 1;
  if v_uid is null then
    select user_id into v_uid from public.player_saves where upper(save_data->'meta'->>'playerId') = v_clean limit 1;
  end if;

  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'Player ID not found: ' || v_clean);
  end if;

  insert into public.player_inbox (user_id, source, title, description, reward_payload)
  values (v_uid, coalesce(p_source, 'support'), p_title, coalesce(p_description, ''), p_reward_payload)
  returning id into v_inbox_id;

  return jsonb_build_object('ok', true, 'inbox_id', v_inbox_id, 'user_id', v_uid, 'player_code', v_clean);
end;
$$;

grant execute on function public.admin_send_inbox_gift(text, text, text, jsonb, text) to authenticated;

-- Admin Promo Codes List & Upsert
create or replace function public.admin_list_promo_codes()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_dyltec_admin() then
    raise exception 'Forbidden: Admin access required';
  end if;
  return coalesce((
    select jsonb_agg(row_to_json(c) order by c.created_at desc)
    from public.promo_codes c
  ), '[]'::jsonb);
end;
$$;

grant execute on function public.admin_list_promo_codes() to authenticated;

create or replace function public.admin_upsert_promo_code(
  p_code text,
  p_title text,
  p_reward_payload jsonb,
  p_max_uses integer default null,
  p_active boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code text := upper(regexp_replace(trim(coalesce(p_code, '')), '\s+', '', 'g'));
begin
  if not public.is_dyltec_admin() then
    raise exception 'Forbidden: Admin access required';
  end if;
  if v_code = '' then
    return jsonb_build_object('ok', false, 'error', 'Promo code cannot be empty');
  end if;

  insert into public.promo_codes (code, title, reward_payload, max_uses, active)
  values (v_code, p_title, p_reward_payload, p_max_uses, coalesce(p_active, true))
  on conflict (code) do update
  set title = excluded.title,
      reward_payload = excluded.reward_payload,
      max_uses = excluded.max_uses,
      active = excluded.active;

  return jsonb_build_object('ok', true, 'code', v_code);
end;
$$;

grant execute on function public.admin_upsert_promo_code(text, text, jsonb, integer, boolean) to authenticated;

-- Player-callable promo redemption RPC (synced with ASCENSION-OF-GODS/supabase/schema.sql)
create or replace function public.redeem_promo_code(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_code text := upper(regexp_replace(trim(coalesce(p_code, '')), '\s+', '', 'g'));
  v_promo record;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error_code', 'unauthenticated');
  end if;
  if v_code = '' then
    return jsonb_build_object('ok', false, 'error_code', 'empty_code');
  end if;

  select * into v_promo
  from public.promo_codes
  where upper(regexp_replace(trim(code), '\s+', '', 'g')) = v_code
  for update;
  if not found or not v_promo.active then
    return jsonb_build_object('ok', false, 'error_code', 'not_found');
  end if;
  if v_promo.expires_at is not null and v_promo.expires_at < now() then
    return jsonb_build_object('ok', false, 'error_code', 'expired');
  end if;
  if v_promo.max_uses is not null and v_promo.used_count >= v_promo.max_uses then
    return jsonb_build_object('ok', false, 'error_code', 'max_uses_reached');
  end if;
  if exists (select 1 from public.promo_redemptions where user_id = v_uid and code = v_promo.code) then
    return jsonb_build_object('ok', false, 'error_code', 'already_redeemed');
  end if;

  insert into public.promo_redemptions (user_id, code) values (v_uid, v_promo.code);
  update public.promo_codes set used_count = used_count + 1 where code = v_promo.code;

  return jsonb_build_object(
    'ok', true,
    'code', v_promo.code,
    'title', v_promo.title,
    'reward', v_promo.reward_payload
  );
end;
$$;

grant execute on function public.redeem_promo_code(text) to authenticated;

-- ============================================================================
-- EXPLICIT TABLE & FUNCTION GRANTS (Mandatory in Supabase 2026+ Data API)
-- ============================================================================
grant usage on schema public to anon, authenticated, service_role;
grant execute on function public.is_dyltec_admin() to anon, authenticated;

grant select on public.admin_users to authenticated;
grant select on public.studio_games to anon, authenticated;
grant insert, update, delete on public.studio_games to authenticated;
grant select on public.studio_posts to anon, authenticated;
grant insert, update, delete on public.studio_posts to authenticated;
grant insert on public.account_deletion_requests to anon, authenticated;
grant select, update, delete on public.account_deletion_requests to authenticated;

grant all on public.admin_users,
  public.studio_games,
  public.studio_posts,
  public.account_deletion_requests
to service_role;

notify pgrst, 'reload schema';

-- ============================================================================
-- HOW TO PROMOTE YOURSELF TO ADMIN (run once after creating your admin account
-- in Supabase -> Authentication -> Users):
--
--   insert into public.admin_users (user_id, email, role)
--   select id, email, 'owner' from auth.users where email = 'TU-CORREO@EJEMPLO.COM'
--   on conflict (user_id) do nothing;
-- ============================================================================
