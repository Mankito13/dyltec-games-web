// DYLTEC Games — Zero-Dependency Supabase REST / Auth / RPC Client
// 100% compatible with Supabase Publishable Keys (`sb_publishable_...`) and Legacy anon keys.
// Automatically provides a full local Demo Store when `config.js` has no Supabase URL yet.

import { SITE_CONFIG } from '../config.js?v=20261216';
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
        ambrosia_fragments: 280,
        battle_pass_premium: true,
        battle_pass_level: 14,
        unlocked_skins: ['aurelius_eclipse_solar', 'seleneira_eclipse', 'petalia_eclipse'],
        unlocked_emblems: ['eclipse_t1'],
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
        ambrosia_fragments: 15,
        battle_pass_premium: false,
        battle_pass_level: 4,
        unlocked_skins: [],
        unlocked_emblems: [],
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
      { code: 'ECLIPSE2026', title: 'Lanzamiento Temporada I: Eclipse', reward_payload: { ambrosiaFragments: 30, essence: 500 }, max_uses: 500, used_count: 4, active: true },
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

const PLAYER_SESSION_KEY = 'dyltec_player_session_v1';
const DEMO_PLAYER_ACCOUNTS_KEY = 'dyltec_demo_player_accounts_v1';

export function getPlayerSession() {
  try {
    const raw = localStorage.getItem(PLAYER_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setPlayerSession(session) {
  try {
    if (!session) localStorage.removeItem(PLAYER_SESSION_KEY);
    else localStorage.setItem(PLAYER_SESSION_KEY, JSON.stringify(session));
  } catch {}
}

export function playerSignOut() {
  setPlayerSession(null);
}

function loadDemoPlayerAccounts() {
  try {
    const raw = localStorage.getItem(DEMO_PLAYER_ACCOUNTS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  const seeded = {
    'demo@dyltecgames.com': {
      userId: 'demo-u-001',
      email: 'demo@dyltecgames.com',
      password: 'demo1234',
      playerCode: 'AOG-7F4K-92Q1',
      displayName: 'Mankito13 (Demo)',
      essence: 2450,
      ambrosiaFragments: 280,
      battlePassPremium: true,
      battlePassLevel: 14,
      unlockedGods: { aurelius: true, kronar: true, seleneira: true, alchemion: true, petalia: true },
      unlockedSkins: { aurelius_eclipse_solar: true, seleneira_eclipse: true },
      unlockedEmblems: { eclipse_t1: true },
      removeAds: true,
      starterBundle: false,
      unclaimedInbox: 1,
    },
  };
  try {
    localStorage.setItem(DEMO_PLAYER_ACCOUNTS_KEY, JSON.stringify(seeded));
  } catch {}
  return seeded;
}

function saveDemoPlayerAccounts(accounts) {
  try {
    localStorage.setItem(DEMO_PLAYER_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {}
}

async function refreshPlayerSession(session) {
  if (!isSupabaseConfigured() || !session?.refreshToken) return null;
  try {
    const res = await fetch(`${baseUrl()}/auth/v1/token?grant_type=refresh_token`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ refresh_token: session.refreshToken }),
    });
    if (!res.ok) return null;
    const data = await res.json().catch(() => ({}));
    if (!data?.access_token) return null;
    const updated = {
      ...session,
      userId: data.user?.id || session.userId,
      email: data.user?.email || session.email,
      accessToken: data.access_token,
      refreshToken: data.refresh_token || session.refreshToken,
    };
    setPlayerSession(updated);
    return updated;
  } catch {
    return null;
  }
}

export async function fetchPlayerAccountData(sessionInput = null) {
  let session = sessionInput || getPlayerSession();
  if (!session) return { ok: false, unauthenticated: true };

  if (session.mode === 'demo' || !isSupabaseConfigured()) {
    const accounts = loadDemoPlayerAccounts();
    const acc = accounts[session.email] || Object.values(accounts)[0];
    return {
      ok: true,
      demo: true,
      userId: acc.userId,
      email: acc.email,
      playerCode: acc.playerCode,
      displayName: acc.displayName,
      essence: acc.essence ?? 2450,
      ambrosiaFragments: acc.ambrosiaFragments ?? 280,
      battlePassPremium: Boolean(acc.battlePassPremium),
      battlePassLevel: acc.battlePassLevel ?? 1,
      unlockedGods: acc.unlockedGods || { aurelius: true },
      unlockedSkins: acc.unlockedSkins || {},
      unlockedEmblems: acc.unlockedEmblems || {},
      removeAds: Boolean(acc.removeAds),
      starterBundle: Boolean(acc.starterBundle),
      unclaimedInbox: acc.unclaimedInbox ?? 0,
      hasCloudSave: true,
    };
  }

  const uid = encodeURIComponent(session.userId);
  const queryAll = (token) =>
    Promise.all([
      fetch(`${baseUrl()}/rest/v1/player_profiles?user_id=eq.${uid}&select=player_code,display_name,platform_origin`, {
        headers: authHeaders(token),
      }),
      fetch(`${baseUrl()}/rest/v1/player_saves?user_id=eq.${uid}&select=save_data,entitlements,save_revision,updated_at`, {
        headers: authHeaders(token),
      }),
      fetch(`${baseUrl()}/rest/v1/player_inbox?user_id=eq.${uid}&claimed=eq.false&select=id`, {
        headers: authHeaders(token),
      }),
      fetch(`${baseUrl()}/rest/v1/player_skins?user_id=eq.${uid}&select=skin_id`, {
        headers: authHeaders(token),
      }).catch(() => ({ ok: false })),
    ]);

  try {
    let [profRes, saveRes, inboxRes, skinsRes] = await queryAll(session.accessToken);
    if (profRes.status === 401 || saveRes.status === 401) {
      const refreshed = await refreshPlayerSession(session);
      if (!refreshed) {
        playerSignOut();
        return { ok: false, expired: true };
      }
      session = refreshed;
      [profRes, saveRes, inboxRes, skinsRes] = await queryAll(session.accessToken);
    }

    const profiles = profRes.ok ? await profRes.json() : [];
    const saves = saveRes.ok ? await saveRes.json() : [];
    const inbox = inboxRes.ok ? await inboxRes.json() : [];
    const skinRows = skinsRes && skinsRes.ok ? await skinsRes.json() : [];

    const prof = profiles?.[0] || null;
    const saveRow = saves?.[0] || null;
    const saveData = saveRow?.save_data || null;
    const entitlements = saveRow?.entitlements || saveData?.entitlements || {};

    // Combine owned skins from save_data.unlockedSkins, entitlements.unlockedSkins & relational player_skins
    const unlockedSkins = { ...(saveData?.unlockedSkins || {}) };
    if (Array.isArray(entitlements?.unlockedSkins)) {
      for (const sid of entitlements.unlockedSkins) if (sid) unlockedSkins[sid] = true;
    }
    if (Array.isArray(skinRows)) {
      for (const r of skinRows) if (r?.skin_id) unlockedSkins[r.skin_id] = true;
    }

    return {
      ok: true,
      demo: false,
      userId: session.userId,
      email: session.email,
      playerCode: prof?.player_code || saveData?.meta?.playerId || null,
      displayName: prof?.display_name || session.email.split('@')[0],
      essence: Number(saveData?.essence || 0),
      ambrosiaFragments: Number(saveData?.ambrosiaFragments ?? entitlements?.ambrosiaFragments ?? 0),
      battlePassPremium: Boolean(saveData?.battlePass?.premium || entitlements?.battlePassPremium),
      battlePassLevel: Number(saveData?.battlePass?.level ?? entitlements?.battlePassLevel ?? 1),
      unlockedGods: saveData?.unlockedGods || { aurelius: true },
      unlockedSkins,
      unlockedEmblems: saveData?.unlockedEmblems || {},
      removeAds: Boolean(entitlements?.removeAds),
      starterBundle: Boolean(entitlements?.starterPackClaimed || entitlements?.starterBundle),
      unclaimedInbox: Array.isArray(inbox) ? inbox.length : 0,
      hasCloudSave: Boolean(saveRow),
      saveRevision: saveRow?.save_revision || 0,
      updatedAt: saveRow?.updated_at || null,
    };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

export async function playerSignIn(email, password) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail || !password) {
    return { ok: false, code: 'missing_fields' };
  }

  if (!isSupabaseConfigured()) {
    const accounts = loadDemoPlayerAccounts();
    const acc = accounts[cleanEmail];
    if (!acc || acc.password !== password) {
      return { ok: false, code: 'invalid_credentials', demo: true };
    }
    const session = { mode: 'demo', userId: acc.userId, email: acc.email };
    setPlayerSession(session);
    const account = await fetchPlayerAccountData(session);
    return { ok: true, session, account };
  }

  try {
    const res = await fetch(`${baseUrl()}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ email: cleanEmail, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.access_token) {
      const rawErr = `${data.error_code || ''} ${data.error_description || ''} ${data.msg || ''} ${data.message || ''}`;
      if (/email_not_confirmed|email not confirmed/i.test(rawErr)) {
        return { ok: false, code: 'email_not_confirmed' };
      }
      if (/invalid_credentials|invalid login|invalid_grant/i.test(rawErr)) {
        return { ok: false, code: 'invalid_credentials' };
      }
      return { ok: false, error: data.error_description || data.msg || data.message || `HTTP ${res.status}` };
    }

    const session = {
      mode: 'supabase',
      userId: data.user?.id,
      email: data.user?.email || cleanEmail,
      accessToken: data.access_token,
      refreshToken: data.refresh_token || '',
    };
    setPlayerSession(session);
    const account = await fetchPlayerAccountData(session);
    return { ok: true, session, account };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

export async function playerSignUp(email, password) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@') || String(password || '').length < 6) {
    return { ok: false, code: 'weak_input' };
  }

  if (!isSupabaseConfigured()) {
    const accounts = loadDemoPlayerAccounts();
    if (accounts[cleanEmail]) {
      return { ok: false, alreadyRegistered: true, code: 'already_registered', demo: true };
    }
    const rand = () => Math.random().toString(36).slice(2, 6).toUpperCase();
    const uid = `demo-u-${Date.now()}`;
    accounts[cleanEmail] = {
      userId: uid,
      email: cleanEmail,
      password,
      playerCode: `AOG-${rand()}-${rand()}`,
      displayName: cleanEmail.split('@')[0],
      essence: 0,
      unlockedGods: { aurelius: true },
      removeAds: false,
      starterBundle: false,
      unclaimedInbox: 0,
    };
    saveDemoPlayerAccounts(accounts);
    const session = { mode: 'demo', userId: uid, email: cleanEmail };
    setPlayerSession(session);
    const account = await fetchPlayerAccountData(session);
    return { ok: true, session, account };
  }

  try {
    const res = await fetch(`${baseUrl()}/auth/v1/signup`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ email: cleanEmail, password }),
    });
    const data = await res.json().catch(() => ({}));
    const rawErr = `${data.error_code || ''} ${data.code || ''} ${data.msg || ''} ${data.message || ''} ${data.error_description || ''}`;
    const userObj = data.user || (data.id ? data : null);

    if (res.status === 429 || /over_email_send_rate_limit|rate limit/i.test(rawErr)) {
      return { ok: false, code: 'email_rate_limit' };
    }

    const explicitDuplicate =
      !res.ok &&
      (data.error_code === 'user_already_exists' ||
        /already registered|already exists|duplicate/i.test(rawErr));
    const obfuscatedDuplicate =
      res.ok && Array.isArray(userObj?.identities) && userObj.identities.length === 0;

    if (explicitDuplicate || obfuscatedDuplicate) {
      return { ok: false, alreadyRegistered: true, code: 'already_registered' };
    }

    if (!res.ok) {
      return { ok: false, error: data.msg || data.message || data.error_description || `HTTP ${res.status}` };
    }

    if (!data.access_token) {
      return { ok: true, pendingConfirmation: true, email: cleanEmail };
    }

    const session = {
      mode: 'supabase',
      userId: userObj?.id,
      email: userObj?.email || cleanEmail,
      accessToken: data.access_token,
      refreshToken: data.refresh_token || '',
    };
    setPlayerSession(session);
    const account = await fetchPlayerAccountData(session);
    return { ok: true, session, account };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

export async function playerEnterDemoAccount() {
  const accounts = loadDemoPlayerAccounts();
  const demo = accounts['demo@dyltecgames.com'];
  const session = { mode: 'demo', userId: demo.userId, email: demo.email };
  setPlayerSession(session);
  const account = await fetchPlayerAccountData(session);
  return { ok: true, session, account };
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
    if (!chk.ok) {
      return {
        ok: false,
        error:
          chk.status === 403
            ? 'HTTP 403 en public.admin_users: ejecuta el archivo actualizado supabase/studio_cms_admin.sql en Supabase SQL Editor para aplicar los permisos GRANT.'
            : `Error consultando public.admin_users (HTTP ${chk.status}).`,
      };
    }
    const adminRows = await chk.json();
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
      bp_premium_players: db.players.filter((p) => p.battle_pass_premium).length,
      total_skins_unlocked: db.players.reduce((a, p) => a + (Array.isArray(p.unlocked_skins) ? p.unlocked_skins.length : 0), 0),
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
      (p) =>
        !q ||
        p.player_code.toUpperCase().includes(q) ||
        p.display_name.toUpperCase().includes(q) ||
        (Array.isArray(p.unlocked_skins) && p.unlocked_skins.some((s) => s.toUpperCase().includes(q)))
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
