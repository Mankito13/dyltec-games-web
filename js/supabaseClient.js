// DYLTEC Games — Zero-Dependency Supabase REST / Auth / RPC Client
// 100% compatible with Supabase Publishable Keys (`sb_publishable_...`) and Legacy anon keys.
// Automatically provides a full local Demo Store when `config.js` has no Supabase URL yet.

import { SITE_CONFIG } from '../config.js';
import { DEFAULT_STUDIO_GAMES, DEFAULT_STUDIO_POSTS } from './data/studioData.js';

const ADMIN_SESSION_KEY = 'dyltec_admin_session_v1';
const DEMO_DB_KEY = 'dyltec_cms_demo_db_v1';

export function isSupabaseConfigured() {
  return Boolean(
    SITE_CONFIG.supabaseUrl &&
      SITE_CONFIG.supabasePublishableKey &&
      SITE_CONFIG.supabaseUrl.startsWith('http')
  );
}

function baseUrl() {
  return SITE_CONFIG.supabaseUrl.replace(/\/+$/, '');
}

function pubKey() {
  return SITE_CONFIG.supabasePublishableKey.trim();
}

function loadDemoDb() {
  try {
    const raw = localStorage.getItem(DEMO_DB_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  const seeded = {
    posts: [...DEFAULT_STUDIO_POSTS],
    games: [...DEFAULT_STUDIO_GAMES],
    players: [
      {
        user_id: 'demo-u-001',
        player_code: 'AOG-7F4K-92Q1',
        display_name: 'Mankito13 (Demo)',
        auth_mode: 'email',
        essence: 2450,
        runs_played: 18,
        victories: 6,
        remove_ads: true,
        save_revision: 42,
        updated_at: new Date(Date.now() - 3600 * 1000).toISOString(),
        unclaimed_inbox: 1,
      },
      {
        user_id: 'demo-u-002',
        player_code: 'AOG-3X9M-44B8',
        display_name: 'Invitado Android',
        auth_mode: 'guest',
        essence: 540,
        runs_played: 5,
        victories: 1,
        remove_ads: false,
        save_revision: 11,
        updated_at: new Date(Date.now() - 86400 * 1000).toISOString(),
        unclaimed_inbox: 0,
      },
    ],
    inboxLog: [],
    promos: [
      { code: 'PANTEON2026', title: 'Regalo de Fundador del Panteón', reward_payload: { essence: 500 }, max_uses: 1000, used_count: 14, active: true },
      { code: 'AURELIUS', title: 'Bendición del Heraldo del Alba', reward_payload: { essence: 350 }, max_uses: null, used_count: 8, active: true },
      { code: 'BIENVENIDO', title: 'Cofre de Bienvenida', reward_payload: { essence: 250 }, max_uses: null, used_count: 23, active: true },
    ],
    deletionRequests: [],
  };
  saveDemoDb(seeded);
  return seeded;
}

function saveDemoDb(db) {
  try {
    localStorage.setItem(DEMO_DB_KEY, JSON.stringify(db));
  } catch {}
}

export function getAdminSession() {
  try {
    const raw = sessionStorage.getItem(ADMIN_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setAdminSession(session) {
  try {
    if (!session) sessionStorage.removeItem(ADMIN_SESSION_KEY);
    else sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
  } catch {}
}

function authHeaders(accessToken = null) {
  const h = {
    apikey: pubKey(),
    'Content-Type': 'application/json',
  };
  if (accessToken) h.Authorization = `Bearer ${accessToken}`;
  return h;
}

// ==================== PUBLIC QUERIES (NEWS, GAMES, WEB SHOP, DELETION) ====================

export async function fetchPublishedPosts(gameSlug = null) {
  if (!isSupabaseConfigured()) {
    const db = loadDemoDb();
    return db.posts
      .filter((p) => p.published && (!gameSlug || p.game_slug === gameSlug))
      .sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at));
  }
  try {
    let url = `${baseUrl()}/rest/v1/studio_posts?published=eq.true&order=published_at.desc&limit=20`;
    if (gameSlug) url += `&game_slug=eq.${encodeURIComponent(gameSlug)}`;
    const res = await fetch(url, { headers: { apikey: pubKey() } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const rows = await res.json();
    return Array.isArray(rows) && rows.length > 0 ? rows : DEFAULT_STUDIO_POSTS.filter((p) => !gameSlug || p.game_slug === gameSlug);
  } catch {
    return DEFAULT_STUDIO_POSTS.filter((p) => !gameSlug || p.game_slug === gameSlug);
  }
}

export async function fetchStudioGames() {
  if (!isSupabaseConfigured()) {
    const db = loadDemoDb();
    return [...db.games].sort((a, b) => (a.sort_order || 10) - (b.sort_order || 10));
  }
  try {
    const url = `${baseUrl()}/rest/v1/studio_games?order=sort_order.asc`;
    const res = await fetch(url, { headers: { apikey: pubKey() } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const rows = await res.json();
    return Array.isArray(rows) && rows.length > 0 ? rows : DEFAULT_STUDIO_GAMES;
  } catch {
    return DEFAULT_STUDIO_GAMES;
  }
}

export async function verifyWebShopPlayer(playerCode) {
  const clean = String(playerCode || '').trim().toUpperCase();
  if (!/^AOG-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(clean)) {
    return { found: false, invalidFormat: true };
  }
  if (!isSupabaseConfigured()) {
    const db = loadDemoDb();
    const match = db.players.find((p) => p.player_code.toUpperCase() === clean);
    return {
      found: true,
      demo: true,
      player_code: clean,
      display_name: match ? match.display_name : 'Héroe del Panteón (Vista Previa)',
    };
  }
  try {
    const res = await fetch(`${baseUrl()}/rest/v1/rpc/public_verify_player_code`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ p_player_code: clean }),
    });
    if (!res.ok) return { found: false, error: `HTTP ${res.status}` };
    const data = await res.json();
    return data || { found: false };
  } catch (err) {
    return { found: false, error: err.message };
  }
}

export async function submitDeletionRequest({ playerCode, email, reason }) {
  const ticket = `DEL-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Date.now().toString().slice(-4)}`;
  const row = {
    ticket_code: ticket,
    player_code: String(playerCode || '').trim().toUpperCase(),
    email: String(email || '').trim().toLowerCase(),
    reason: String(reason || '').trim(),
    status: 'pending',
    created_at: new Date().toISOString(),
  };

  if (!isSupabaseConfigured()) {
    const db = loadDemoDb();
    db.deletionRequests.unshift({ id: `demo-${Date.now()}`, ...row });
    saveDemoDb(db);
    return { ok: true, demo: true, ticket };
  }

  try {
    const res = await fetch(`${baseUrl()}/rest/v1/account_deletion_requests`, {
      method: 'POST',
      headers: { ...authHeaders(), Prefer: 'return=minimal' },
      body: JSON.stringify(row),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      return { ok: false, error: errText || `HTTP ${res.status}` };
    }
    return { ok: true, ticket };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

// ==================== ADMIN AUTH & CMS / PLAYER / INBOX RPCs ====================

export async function adminSignIn(email, password) {
  if (!isSupabaseConfigured()) {
    return { ok: false, notConfigured: true };
  }
  try {
    const res = await fetch(`${baseUrl()}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.access_token) {
      return { ok: false, error: data.error_description || data.msg || 'Credenciales incorrectas.' };
    }

    // Verify user belongs to public.admin_users!
    const chk = await fetch(`${baseUrl()}/rest/v1/admin_users?user_id=eq.${encodeURIComponent(data.user.id)}&select=email,role`, {
      headers: authHeaders(data.access_token),
    });
    const adminRows = chk.ok ? await chk.json() : [];
    if (!Array.isArray(adminRows) || adminRows.length === 0) {
      return {
        ok: false,
        error: 'Esta cuenta no está registrada en public.admin_users. Agrégala desde Supabase SQL Editor.',
      };
    }

    const session = {
      mode: 'supabase',
      userId: data.user.id,
      email: data.user.email,
      role: adminRows[0].role || 'owner',
      accessToken: data.access_token,
    };
    setAdminSession(session);
    return { ok: true, session };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

export function adminEnterDemoMode() {
  const session = {
    mode: 'demo',
    userId: 'demo-admin',
    email: 'admin@dyltecgames.com (Modo Vista Previa)',
    role: 'owner',
    accessToken: null,
  };
  setAdminSession(session);
  return session;
}

export function adminSignOut() {
  setAdminSession(null);
}

export async function adminFetchStats(session) {
  if (session.mode === 'demo') {
    const db = loadDemoDb();
    return {
      total_players: db.players.length,
      verified_purchases: 3,
      revenue_cents: 1297,
      unclaimed_gifts: db.players.reduce((a, p) => a + (p.unclaimed_inbox || 0), 0),
      published_posts: db.posts.filter((p) => p.published).length,
      pending_deletions: db.deletionRequests.filter((d) => d.status === 'pending').length,
      active_promos: db.promos.filter((p) => p.active).length,
    };
  }
  const res = await fetch(`${baseUrl()}/rest/v1/rpc/admin_get_dashboard_stats`, {
    method: 'POST',
    headers: authHeaders(session.accessToken),
    body: '{}',
  });
  if (!res.ok) throw new Error(`Stats HTTP ${res.status}`);
  return res.json();
}

export async function adminListPosts(session) {
  if (session.mode === 'demo') {
    return [...loadDemoDb().posts].sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at));
  }
  const res = await fetch(`${baseUrl()}/rest/v1/studio_posts?order=published_at.desc`, {
    headers: authHeaders(session.accessToken),
  });
  if (!res.ok) throw new Error(`Posts HTTP ${res.status}`);
  return res.json();
}

export async function adminSavePost(session, post) {
  const slug =
    post.slug?.trim() ||
    `${post.game_slug || 'studio'}-${(post.title_es || 'post')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 32)}-${Date.now().toString().slice(-4)}`;

  const payload = {
    slug,
    game_slug: post.game_slug || 'ascension-of-gods',
    category: post.category || 'devlog',
    title_es: post.title_es.trim(),
    title_en: (post.title_en || post.title_es).trim(),
    summary_es: (post.summary_es || '').trim(),
    summary_en: (post.summary_en || post.summary_es || '').trim(),
    body_es: (post.body_es || '').trim(),
    body_en: (post.body_en || post.body_es || '').trim(),
    published: Boolean(post.published),
    published_at: post.published_at || new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  if (session.mode === 'demo') {
    const db = loadDemoDb();
    const idx = db.posts.findIndex((p) => p.slug === slug || (post.id && p.id === post.id));
    if (idx >= 0) db.posts[idx] = { ...db.posts[idx], ...payload };
    else db.posts.unshift({ id: `demo-post-${Date.now()}`, ...payload });
    saveDemoDb(db);
    return { ok: true };
  }

  const res = await fetch(`${baseUrl()}/rest/v1/studio_posts?on_conflict=slug`, {
    method: 'POST',
    headers: { ...authHeaders(session.accessToken), Prefer: 'resolution=merge-duplicates' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
  return { ok: true };
}

export async function adminDeletePost(session, idOrSlug) {
  if (session.mode === 'demo') {
    const db = loadDemoDb();
    db.posts = db.posts.filter((p) => p.id !== idOrSlug && p.slug !== idOrSlug);
    saveDemoDb(db);
    return { ok: true };
  }
  const res = await fetch(`${baseUrl()}/rest/v1/studio_posts?id=eq.${encodeURIComponent(idOrSlug)}`, {
    method: 'DELETE',
    headers: authHeaders(session.accessToken),
  });
  return { ok: res.ok };
}

export async function adminSaveGame(session, game) {
  const payload = {
    slug: game.slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
    title: game.title.trim(),
    tagline_es: game.tagline_es.trim(),
    tagline_en: (game.tagline_en || game.tagline_es).trim(),
    status: game.status || 'in_development',
    platforms: game.platforms,
    play_store_url: game.play_store_url || '',
    featured: Boolean(game.featured),
    sort_order: Number(game.sort_order) || 10,
    updated_at: new Date().toISOString(),
  };

  if (session.mode === 'demo') {
    const db = loadDemoDb();
    const idx = db.games.findIndex((g) => g.slug === payload.slug);
    if (idx >= 0) db.games[idx] = { ...db.games[idx], ...payload };
    else db.games.push(payload);
    saveDemoDb(db);
    return { ok: true };
  }

  const res = await fetch(`${baseUrl()}/rest/v1/studio_games?on_conflict=slug`, {
    method: 'POST',
    headers: { ...authHeaders(session.accessToken), Prefer: 'resolution=merge-duplicates' },
    body: JSON.stringify(payload),
  });
  return { ok: res.ok, error: res.ok ? '' : `HTTP ${res.status}` };
}

export async function adminSearchPlayers(session, query = '') {
  if (session.mode === 'demo') {
    const q = query.trim().toUpperCase();
    return loadDemoDb().players.filter(
      (p) => !q || p.player_code.toUpperCase().includes(q) || p.display_name.toUpperCase().includes(q)
    );
  }
  const res = await fetch(`${baseUrl()}/rest/v1/rpc/admin_search_players`, {
    method: 'POST',
    headers: authHeaders(session.accessToken),
    body: JSON.stringify({ p_query: query }),
  });
  if (!res.ok) throw new Error(`Players HTTP ${res.status}`);
  return res.json();
}

export async function adminSendInboxGift(session, { playerCode, title, description, rewardPayload, source = 'support' }) {
  if (session.mode === 'demo') {
    const db = loadDemoDb();
    const clean = playerCode.trim().toUpperCase();
    const target = db.players.find((p) => p.player_code.toUpperCase() === clean);
    if (!target) return { ok: false, error: `Jugador no encontrado en Demo: ${clean}` };
    target.unclaimed_inbox = (target.unclaimed_inbox || 0) + 1;
    db.inboxLog.unshift({
      player_code: clean,
      title,
      description,
      reward_payload: rewardPayload,
      sent_at: new Date().toISOString(),
    });
    saveDemoDb(db);
    return { ok: true, demo: true, player_code: clean };
  }
  const res = await fetch(`${baseUrl()}/rest/v1/rpc/admin_send_inbox_gift`, {
    method: 'POST',
    headers: authHeaders(session.accessToken),
    body: JSON.stringify({
      p_player_code: playerCode,
      p_title: title,
      p_description: description,
      p_reward_payload: rewardPayload,
      p_source: source,
    }),
  });
  if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
  return res.json();
}

export async function adminListPromos(session) {
  if (session.mode === 'demo') {
    return loadDemoDb().promos;
  }
  const res = await fetch(`${baseUrl()}/rest/v1/rpc/admin_list_promo_codes`, {
    method: 'POST',
    headers: authHeaders(session.accessToken),
    body: '{}',
  });
  if (!res.ok) throw new Error(`Promos HTTP ${res.status}`);
  return res.json();
}

export async function adminUpsertPromo(session, { code, title, rewardPayload, maxUses = null, active = true }) {
  const clean = code.trim().toUpperCase();
  if (session.mode === 'demo') {
    const db = loadDemoDb();
    const idx = db.promos.findIndex((p) => p.code === clean);
    const entry = { code: clean, title, reward_payload: rewardPayload, max_uses: maxUses, used_count: 0, active };
    if (idx >= 0) db.promos[idx] = { ...db.promos[idx], ...entry };
    else db.promos.unshift(entry);
    saveDemoDb(db);
    return { ok: true };
  }
  const res = await fetch(`${baseUrl()}/rest/v1/rpc/admin_upsert_promo_code`, {
    method: 'POST',
    headers: authHeaders(session.accessToken),
    body: JSON.stringify({
      p_code: clean,
      p_title: title,
      p_reward_payload: rewardPayload,
      p_max_uses: maxUses,
      p_active: active,
    }),
  });
  if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
  return res.json();
}

export async function adminListDeletionRequests(session) {
  if (session.mode === 'demo') {
    return loadDemoDb().deletionRequests;
  }
  const res = await fetch(`${baseUrl()}/rest/v1/account_deletion_requests?order=created_at.desc`, {
    headers: authHeaders(session.accessToken),
  });
  if (!res.ok) throw new Error(`Deletions HTTP ${res.status}`);
  return res.json();
}

export async function adminUpdateDeletionStatus(session, id, status) {
  if (session.mode === 'demo') {
    const db = loadDemoDb();
    const row = db.deletionRequests.find((r) => r.id === id);
    if (row) row.status = status;
    saveDemoDb(db);
    return { ok: true };
  }
  const res = await fetch(`${baseUrl()}/rest/v1/account_deletion_requests?id=eq.${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: authHeaders(session.accessToken),
    body: JSON.stringify({
      status,
      resolved_at: status === 'completed' ? new Date().toISOString() : null,
    }),
  });
  return { ok: res.ok };
}
