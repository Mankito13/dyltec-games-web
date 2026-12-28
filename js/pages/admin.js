import { AOG_EMBLEMS, AOG_GODS, AOG_SKINS } from '../data/aogData.js';
import { isEn, onLangChange } from '../i18n.js';
import { mountShell } from '../shell.js';
import {
  adminDeletePost,
  adminEnterDemoMode,
  adminFetchStats,
  adminListDeletionRequests,
  adminListPosts,
  adminListPromos,
  adminSaveGame,
  adminSavePost,
  adminSearchPlayers,
  adminSendInboxGift,
  adminSignIn,
  adminSignOut,
  adminUpdateDeletionStatus,
  adminUpsertPromo,
  fetchStudioGames,
  getAdminSession,
  isSupabaseConfigured,
} from '../supabaseClient.js';

let session = getAdminSession();
let activeTab = 'overview';
let state = {
  stats: null,
  posts: [],
  games: [],
  players: [],
  promos: [],
  deletions: [],
  playerQuery: '',
};

const SKIN_MAP = Object.fromEntries(AOG_SKINS.map((s) => [s.id, s]));

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(msg, type = 'ok') {
  const el = document.getElementById('admin-toast');
  if (!el) return;
  el.className = `notice ${type}`;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add('hidden'), 5000);
}

async function refreshAll() {
  if (!session) return;
  try {
    const [stats, posts, games, players, promos, deletions] = await Promise.all([
      adminFetchStats(session),
      adminListPosts(session),
      fetchStudioGames(),
      adminSearchPlayers(session, state.playerQuery),
      adminListPromos(session),
      adminListDeletionRequests(session),
    ]);
    state = { ...state, stats, posts, games, players, promos, deletions };
    renderWorkspace();
  } catch (err) {
    showToast(`Error cargando datos: ${err.message}`, 'err');
  }
}

function renderAuthView() {
  const authEl = document.getElementById('admin-auth-view');
  const appEl = document.getElementById('admin-app-view');
  authEl.classList.remove('hidden');
  appEl.classList.add('hidden');

  const en = isEn();
  const configured = isSupabaseConfigured();
  const badge = document.getElementById('admin-config-notice');
  if (badge) {
    if (configured) {
      badge.className = 'notice ok';
      badge.textContent = en
        ? 'Connected to live Supabase Auth & RLS. Sign in with your registered admin email.'
        : 'Conectado a Supabase Auth y RLS real. Inicia sesión con tu correo de administrador autorizado.';
    } else {
      badge.className = 'notice warn';
      badge.textContent = en
        ? 'Supabase URL/Publishable Key not set in config.js yet. You can explore every feature right now in Local Preview Mode.'
        : 'Aún no has puesto tu URL y Publishable Key en config.js. Puedes probar todo ahora mismo en Modo Vista Previa Local.';
    }
  }
  const demoBtn = document.getElementById('btn-admin-demo');
  demoBtn?.classList.toggle('hidden', configured);
}

function renderWorkspace() {
  const authEl = document.getElementById('admin-auth-view');
  const appEl = document.getElementById('admin-app-view');
  if (!session) {
    renderAuthView();
    return;
  }
  authEl.classList.add('hidden');
  appEl.classList.remove('hidden');

  const en = isEn();
  document.getElementById('admin-session-email').textContent = session.email;
  const modePill = document.getElementById('admin-mode-pill');
  modePill.className = session.mode === 'supabase' ? 'tag tag-live' : 'tag tag-amber';
  modePill.textContent =
    session.mode === 'supabase'
      ? 'SUPABASE LIVE · RLS'
      : en
      ? 'LOCAL PREVIEW MODE'
      : 'MODO VISTA PREVIA LOCAL';

  document.querySelectorAll('.admin-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-tab') === activeTab);
  });

  const body = document.getElementById('admin-tab-content');
  if (activeTab === 'overview') renderOverviewTab(body);
  else if (activeTab === 'posts') renderPostsTab(body);
  else if (activeTab === 'games') renderGamesTab(body);
  else if (activeTab === 'players') renderPlayersTab(body);
  else if (activeTab === 'promos') renderPromosTab(body);
  else if (activeTab === 'deletions') renderDeletionsTab(body);
}

function renderOverviewTab(container) {
  const en = isEn();
  const s = state.stats || {};
  const revUsd = ((Number(s.revenue_cents) || 0) / 100).toFixed(2);

  container.innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card">
        <span class="kpi-label">${en ? 'Cloud Players' : 'Jugadores en Nube'}</span>
        <div class="kpi-value">${s.total_players ?? 0}</div>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">${en ? 'Olympus Pass T1' : 'Pases Olimpo T1'}</span>
        <div class="kpi-value" style="color:var(--aog-gold)">${s.bp_premium_players ?? 0}</div>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">${en ? 'Unlocked Skins' : 'Skins Desbloqueadas'}</span>
        <div class="kpi-value" style="color:#f472b6">${s.total_skins_unlocked ?? 0}</div>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">${en ? 'Verified Purchases' : 'Compras Verificadas'}</span>
        <div class="kpi-value">${s.verified_purchases ?? 0}</div>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">${en ? 'Recorded Revenue' : 'Ingresos Registrados'}</span>
        <div class="kpi-value">$${revUsd}</div>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">${en ? 'Unclaimed Inbox Gifts' : 'Regalos Sin Reclamar'}</span>
        <div class="kpi-value">${s.unclaimed_gifts ?? 0}</div>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">${en ? 'Published Posts' : 'Noticias Publicadas'}</span>
        <div class="kpi-value">${s.published_posts ?? 0}</div>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">${en ? 'Active Promo Codes' : 'Códigos Activos'}</span>
        <div class="kpi-value">${s.active_promos ?? 0}</div>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">${en ? 'Pending Deletions' : 'Solicitudes Borrado'}</span>
        <div class="kpi-value">${s.pending_deletions ?? 0}</div>
      </div>
    </div>

    <div class="admin-panel-card">
      <h3>${en ? 'Quick Studio Actions' : 'Acciones Rápidas del Estudio'}</h3>
      <p>${
        en
          ? 'Everything you publish in News or Games updates the public DYLTEC Games website automatically. Gifts sent in Players (including Battle Pass T1, exclusive Aurelius Eclipse skins & Ambrosia) appear in-game inside Store → Inbox.'
          : 'Todo lo que publiques en Noticias o Juegos se refleja automáticamente en el portal público de DYLTEC Games. Los regalos enviados en Jugadores (incluyendo Pase T1, skins exclusivas de Aurelius Eclipse y Ambrosía ✦) llegan directo a 🛒 Tienda → 📬 Buzón dentro del juego.'
      }</p>
      <div class="admin-row-actions">
        <button type="button" class="btn btn-sm btn-primary" data-jump-tab="posts">${en ? '+ New News Post' : '+ Nueva Publicación'}</button>
        <button type="button" class="btn btn-sm btn-gold" data-jump-tab="players">${en ? 'Gift Pass / Skins / Ambrosia' : 'Regalar Pase / Skins / Ambrosía'}</button>
        <button type="button" class="btn btn-sm btn-ghost" data-jump-tab="promos">${en ? 'Manage Promo Codes' : 'Códigos Promocionales'}</button>
        <button type="button" class="btn btn-sm btn-ghost" data-jump-tab="games">${en ? 'Manage Games' : 'Administrar Juegos'}</button>
      </div>
    </div>
  `;

  container.querySelectorAll('[data-jump-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.getAttribute('data-jump-tab');
      renderWorkspace();
    });
  });
}

function renderPostsTab(container) {
  const en = isEn();
  container.innerHTML = `
    <div class="admin-split">
      <form id="form-admin-post" class="admin-panel-card">
        <h3>${en ? 'Publish News / Devlog' : 'Publicar Noticia / Devlog'}</h3>
        <div class="form-grid-2">
          <div class="field">
            <label>${en ? 'Target Section' : 'Proyecto / Sección'}</label>
            <select id="post-game" class="select">
              <option value="ascension-of-gods">Ascension of Gods</option>
              <option value="studio">DYLTEC Games (Estudio)</option>
            </select>
          </div>
          <div class="field">
            <label>${en ? 'Category' : 'Categoría'}</label>
            <select id="post-cat" class="select">
              <option value="devlog">Devlog</option>
              <option value="patch_notes">${en ? 'Patch Notes' : 'Notas de Parche'}</option>
              <option value="news">${en ? 'Studio News' : 'Noticia'}</option>
              <option value="event">${en ? 'Event' : 'Evento'}</option>
            </select>
          </div>
        </div>
        <div class="field">
          <label>${en ? 'Title (Spanish)' : 'Título (Español)'}</label>
          <input id="post-title-es" class="input" required placeholder="Ej. Temporada I: Eclipse del Olimpo" />
        </div>
        <div class="field">
          <label>${en ? 'Title (English)' : 'Título (Inglés — opcional)'}</label>
          <input id="post-title-en" class="input" placeholder="e.g. Season I: Eclipse of Olympus" />
        </div>
        <div class="field">
          <label>${en ? 'Short Summary (ES)' : 'Resumen corto (Español)'}</label>
          <input id="post-summary-es" class="input" required placeholder="Resumen breve que se ve en la tarjeta..." />
        </div>
        <div class="field">
          <label>${en ? 'Full Body (ES)' : 'Contenido completo (Español)'}</label>
          <textarea id="post-body-es" class="textarea" placeholder="Escribe aquí las novedades del parche o devlog..."></textarea>
        </div>
        <div class="field">
          <label>${en ? 'Full Body (EN — optional)' : 'Contenido completo (Inglés — opcional)'}</label>
          <textarea id="post-body-en" class="textarea" placeholder="English version..."></textarea>
        </div>
        <label style="display:flex;align-items:center;gap:8px;font-size:0.86rem;color:var(--text-secondary)">
          <input id="post-published" type="checkbox" checked />
          ${en ? 'Publish immediately on live website' : 'Publicar inmediatamente en la página web'}
        </label>
        <button type="submit" class="btn btn-primary">${en ? 'Save & Publish Post' : 'Guardar y Publicar'}</button>
      </form>

      <div class="admin-panel-card">
        <h3>${en ? 'Existing Posts' : 'Publicaciones Existentes'} (${state.posts.length})</h3>
        <div id="admin-posts-list" style="display:flex;flex-direction:column;gap:10px">
          ${state.posts
            .map(
              (p) => `
            <div class="admin-list-item">
              <div class="admin-list-head">
                <strong>${esc(en ? p.title_en || p.title_es : p.title_es)}</strong>
                <span class="tag ${p.published ? 'tag-live' : ''}">${p.published ? (en ? 'LIVE' : 'PUBLICADA') : 'BORRADOR'}</span>
              </div>
              <p style="font-size:0.8rem">${esc(p.game_slug)} · ${esc(p.category)} · ${new Date(p.published_at).toLocaleDateString()}</p>
              <div class="admin-row-actions">
                <button type="button" class="btn btn-sm btn-danger" data-del-post="${esc(p.id || p.slug)}">${en ? 'Delete' : 'Eliminar'}</button>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </div>
  `;

  document.getElementById('form-admin-post')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const res = await adminSavePost(session, {
      game_slug: document.getElementById('post-game').value,
      category: document.getElementById('post-cat').value,
      title_es: document.getElementById('post-title-es').value,
      title_en: document.getElementById('post-title-en').value,
      summary_es: document.getElementById('post-summary-es').value,
      body_es: document.getElementById('post-body-es').value,
      body_en: document.getElementById('post-body-en').value,
      published: document.getElementById('post-published').checked,
    });
    if (res.ok) {
      showToast(en ? 'Post published live!' : '¡Publicación guardada y visible en el sitio!');
      await refreshAll();
    } else {
      showToast(res.error || 'Error', 'err');
    }
  });

  container.querySelectorAll('[data-del-post]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-del-post');
      await adminDeletePost(session, id);
      showToast(en ? 'Post deleted.' : 'Publicación eliminada.', 'warn');
      await refreshAll();
    });
  });
}

function renderGamesTab(container) {
  const en = isEn();
  container.innerHTML = `
    <div class="admin-split">
      <form id="form-admin-game" class="admin-panel-card">
        <h3>${en ? 'Add / Update Studio Game' : 'Agregar / Actualizar Juego'}</h3>
        <div class="form-grid-2">
          <div class="field">
            <label>Slug (URL)</label>
            <input id="game-slug" class="input" required placeholder="ascension-of-gods" />
          </div>
          <div class="field">
            <label>${en ? 'Status' : 'Estado'}</label>
            <select id="game-status" class="select">
              <option value="beta">Beta Android</option>
              <option value="live">${en ? 'Live' : 'Disponible'}</option>
              <option value="in_development">${en ? 'In Development' : 'En Desarrollo'}</option>
              <option value="coming_soon">${en ? 'Coming Soon' : 'Próximamente'}</option>
            </select>
          </div>
        </div>
        <div class="field">
          <label>${en ? 'Game Title' : 'Nombre del Juego'}</label>
          <input id="game-title" class="input" required placeholder="Ej. PROJECT CYBERIA" />
        </div>
        <div class="field">
          <label>${en ? 'Description (ES)' : 'Descripción (Español)'}</label>
          <textarea id="game-desc-es" class="textarea" required></textarea>
        </div>
        <div class="field">
          <label>${en ? 'Description (EN)' : 'Descripción (Inglés)'}</label>
          <textarea id="game-desc-en" class="textarea"></textarea>
        </div>
        <div class="field">
          <label>${en ? 'Platforms (comma-separated)' : 'Plataformas (separadas por coma)'}</label>
          <input id="game-platforms" class="input" value="Android, Web, Steam (Soon)" />
        </div>
        <button type="submit" class="btn btn-primary">${en ? 'Save Game to Catalog' : 'Guardar en Catálogo'}</button>
      </form>

      <div class="admin-panel-card">
        <h3>${en ? 'Studio Catalog' : 'Catálogo Actual'} (${state.games.length})</h3>
        ${state.games
          .map(
            (g) => `
          <div class="admin-list-item">
            <div class="admin-list-head">
              <strong>${esc(g.title)}</strong>
              <span class="tag tag-beta">${esc(g.status)}</span>
            </div>
            <p style="font-size:0.84rem">${esc(en ? g.tagline_en || g.tagline_es : g.tagline_es)}</p>
            <span style="font-family:var(--font-mono);font-size:0.74rem;color:var(--text-muted)">slug: ${esc(g.slug)}</span>
          </div>
        `
          )
          .join('')}
      </div>
    </div>
  `;

  document.getElementById('form-admin-game')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const res = await adminSaveGame(session, {
      slug: document.getElementById('game-slug').value,
      title: document.getElementById('game-title').value,
      status: document.getElementById('game-status').value,
      tagline_es: document.getElementById('game-desc-es').value,
      tagline_en: document.getElementById('game-desc-en').value,
      platforms: document
        .getElementById('game-platforms')
        .value.split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    if (res.ok) {
      showToast(en ? 'Studio catalog updated!' : '¡Catálogo del estudio actualizado!');
      await refreshAll();
    } else {
      showToast(res.error || 'Error', 'err');
    }
  });
}

function formatOwnedSkinsHtml(skinsList, en) {
  const list = Array.isArray(skinsList) ? skinsList : [];
  if (!list.length) {
    return `<span style="color:var(--text-muted);font-size:0.75rem">—</span>`;
  }
  return `<div class="admin-skin-chips">${list
    .map((sid) => {
      const def = SKIN_MAP[sid];
      const isBp = def?.source === 'battle_pass';
      const label = def ? `${def.godName.slice(0, 3)}·${en ? def.nameEn : def.nameEs}` : sid;
      return `<span class="admin-skin-chip${isBp ? ' is-bp' : ''}" title="${esc(sid)}">${isBp ? '👑 ' : ''}${esc(label)}</span>`;
    })
    .join('')}</div>`;
}

function renderPlayersTab(container) {
  const en = isEn();
  const godOptions = AOG_GODS.filter((g) => g.id !== 'aurelius')
    .map((g) => `<option value="${g.id}">${g.name}</option>`)
    .join('');

  const skinCheckboxesHtml = AOG_SKINS.map(
    (s) => `
      <label class="admin-skin-opt">
        <input type="checkbox" name="gift-skin" value="${s.id}" />
        <img src="../assets/art/${s.art}" alt="${esc(s.nameEs)}" loading="lazy" />
        <span>
          <strong>${esc(s.godName)} · ${esc(en ? s.nameEn : s.nameEs)}</strong>
          <small>${esc(en ? s.badgeEn : s.badgeEs)}</small>
        </span>
      </label>
    `
  ).join('');

  container.innerHTML = `
    <div class="admin-split">
      <form id="form-admin-gift" class="admin-panel-card">
        <h3>${en ? 'Send Reward to Player Inbox' : 'Enviar Regalo al Buzón del Jugador'}</h3>
        <p style="font-size:0.84rem">${
          en
            ? 'Deposits directly into public.player_inbox. Supports Battle Pass T1, exclusive & store 3D skins, Ambrosia (✦), Essence (◈), Gods, Emblems, and Remove-Ads.'
            : 'Se deposita directo en public.player_inbox. Permite regalar Pase del Olimpo T1, skins exclusivas y de tienda, Fragmentos de Ambrosía (✦), Esencia (◈), Dioses, Emblemas y Sin Anuncios.'
        }</p>
        <div class="field">
          <label>${en ? 'Target Player ID' : 'ID del Jugador Destino'}</label>
          <input id="gift-player-code" class="input" required placeholder="AOG-7F4K-92Q1" style="font-family:var(--font-mono);text-transform:uppercase" />
        </div>
        <div class="field">
          <label>${en ? 'Inbox Message Title' : 'Título del Regalo'}</label>
          <input id="gift-title" class="input" required value="${en ? 'Gift from DYLTEC Games' : 'Regalo de DYLTEC Games'}" />
        </div>
        <div class="field">
          <label>${en ? 'Description' : 'Mensaje para el jugador'}</label>
          <input id="gift-desc" class="input" value="${en ? 'Thank you for playing Ascension of Gods!' : '¡Gracias por apoyar Ascension of Gods!'}" />
        </div>
        <div class="form-grid-2">
          <div class="field">
            <label>${en ? 'Divine Essence (◈)' : 'Esencia Divina (◈)'}</label>
            <input id="gift-essence" class="input" type="number" min="0" step="50" value="0" />
          </div>
          <div class="field">
            <label>${en ? 'Ambrosia Fragments (✦)' : 'Fragmentos de Ambrosía (✦)'}</label>
            <input id="gift-ambrosia" class="input" type="number" min="0" step="10" value="0" />
          </div>
        </div>
        <div class="form-grid-2">
          <div class="field">
            <label>${en ? 'Unlock God (Optional)' : 'Desbloquear Dios (Opcional)'}</label>
            <select id="gift-god" class="select">
              <option value="">— ${en ? 'None' : 'Ninguno'} —</option>
              ${godOptions}
            </select>
          </div>
          <div class="field">
            <label>${en ? 'Trial Runes (🎟️)' : 'Runas de Prueba (🎟️)'}</label>
            <input id="gift-runes" class="input" type="number" min="0" step="1" value="0" />
          </div>
        </div>
        <div class="field">
          <label>${en ? 'Gift Season I Skins (Includes Battle Pass Exclusives)' : 'Regalar Aspectos T1 (Incluye Exclusivas del Pase)'}</label>
          <div class="admin-skin-grid">${skinCheckboxesHtml}</div>
        </div>
        <div class="admin-check-row">
          <label>
            <input id="gift-battle-pass" type="checkbox" />
            👑 ${en ? 'Grant Olympus Battle Pass T1 (+ Aurelius Eclipse Lv. 1)' : 'Otorgar Pase del Olimpo · Temporada I (+ Aurelius Eclipse Niv. 1)'}
          </label>
          <label>
            <input id="gift-emblem-t1" type="checkbox" />
            🌑 ${en ? 'Grant Season I Emblem (Witness of the Eclipse)' : 'Otorgar Emblema Temporada I (Testigo del Eclipse)'}
          </label>
          <label>
            <input id="gift-remove-ads" type="checkbox" />
            🛡️ ${en ? 'Grant Permanent Remove-Ads Pass' : 'Otorgar Pase Sin Anuncios Permanente'}
          </label>
        </div>
        <button type="submit" class="btn btn-gold">${en ? 'Send to In-Game Inbox' : 'Enviar al Buzón del Juego'}</button>
      </form>

      <div class="admin-panel-card">
        <div class="admin-list-head">
          <h3>${en ? 'Players Directory & Owned Skins' : 'Jugadores & Skins en Supabase'} (${state.players.length})</h3>
          <div style="display:flex;gap:8px">
            <input id="player-search-input" class="input" value="${esc(state.playerQuery)}" placeholder="${en ? 'AOG-ID / email / skin...' : 'AOG-ID / correo / skin...'}" style="width:190px;padding:7px 10px;font-size:0.82rem" />
            <button type="button" id="btn-player-search" class="btn btn-sm btn-ghost">${en ? 'Search' : 'Buscar'}</button>
          </div>
        </div>
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>${en ? 'Player & Passes' : 'Jugador y Pases'}</th>
                <th>◈ / ✦</th>
                <th>${en ? 'Owned Skins' : 'Skins en Cuenta'}</th>
                <th>${en ? 'Inbox' : 'Buzón'}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              ${state.players
                .map(
                  (p) => `
                <tr>
                  <td><code>${esc(p.player_code)}</code></td>
                  <td>
                    <div>${esc(p.display_name)}</div>
                    <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">
                      ${p.battle_pass_premium ? `<span class="tag tag-gold">👑 T1 Nv.${p.battle_pass_level || 1}</span>` : `<span class="tag" style="opacity:0.65">T1 Nv.${p.battle_pass_level || 1}</span>`}
                      ${p.remove_ads ? '<span class="tag tag-live">NO-ADS</span>' : ''}
                    </div>
                  </td>
                  <td style="white-space:nowrap">
                    <div>◈ ${Number(p.essence || 0).toLocaleString()}</div>
                    <div style="color:#f472b6;font-weight:600">✦ ${Number(p.ambrosia_fragments || 0).toLocaleString()}</div>
                  </td>
                  <td>${formatOwnedSkinsHtml(p.unlocked_skins, en)}</td>
                  <td>${p.unclaimed_inbox || 0}</td>
                  <td>
                    <button type="button" class="btn btn-sm btn-ghost" data-pick-player="${esc(p.player_code)}">
                      ${en ? 'Gift' : 'Regalar'}
                    </button>
                  </td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  document.getElementById('btn-player-search')?.addEventListener('click', async () => {
    state.playerQuery = document.getElementById('player-search-input').value.trim();
    state.players = await adminSearchPlayers(session, state.playerQuery);
    renderWorkspace();
  });

  container.querySelectorAll('[data-pick-player]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = btn.getAttribute('data-pick-player');
      const input = document.getElementById('gift-player-code');
      if (input) {
        input.value = code;
        input.focus();
      }
    });
  });

  document.getElementById('form-admin-gift')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const rewardPayload = {};
    const ess = Number(document.getElementById('gift-essence').value) || 0;
    const ambrosia = Number(document.getElementById('gift-ambrosia').value) || 0;
    const runes = Number(document.getElementById('gift-runes').value) || 0;
    const godId = document.getElementById('gift-god').value;
    const selectedSkins = Array.from(container.querySelectorAll('input[name="gift-skin"]:checked')).map((el) => el.value);
    const battlePass = document.getElementById('gift-battle-pass').checked;
    const emblemT1 = document.getElementById('gift-emblem-t1').checked;
    const removeAds = document.getElementById('gift-remove-ads').checked;

    if (ess > 0) rewardPayload.essence = ess;
    if (ambrosia > 0) rewardPayload.ambrosiaFragments = ambrosia;
    if (runes > 0) rewardPayload.trialRunes = runes;
    if (godId) rewardPayload.godId = godId;
    if (selectedSkins.length === 1) rewardPayload.skinId = selectedSkins[0];
    else if (selectedSkins.length > 1) rewardPayload.skinIds = selectedSkins;
    if (battlePass) rewardPayload.battlePassPremium = true;
    if (emblemT1) rewardPayload.emblemId = 'eclipse_t1';
    if (removeAds) rewardPayload.removeAds = true;

    if (Object.keys(rewardPayload).length === 0) {
      showToast(
        en
          ? 'Choose at least one reward item (Essence, Ambrosia, Skin, Battle Pass, God, Emblem, or Remove-Ads).'
          : 'Elige al menos una recompensa (Esencia, Ambrosía, Skin, Pase T1, Dios, Emblema o Sin Anuncios).',
        'warn'
      );
      return;
    }

    const res = await adminSendInboxGift(session, {
      playerCode: document.getElementById('gift-player-code').value,
      title: document.getElementById('gift-title').value,
      description: document.getElementById('gift-desc').value,
      rewardPayload,
      source: 'support',
    });
    if (res.ok) {
      showToast(
        en
          ? `Gift delivered to ${res.player_code}'s Inbox!`
          : `¡Regalo enviado al Buzón de ${res.player_code}!`
      );
      await refreshAll();
    } else {
      showToast(res.error || 'Error al enviar regalo', 'err');
    }
  });
}

function renderPromosTab(container) {
  const en = isEn();
  const skinOptions = AOG_SKINS.map(
    (s) => `<option value="${s.id}">${s.godName} · ${en ? s.nameEn : s.nameEs} (${s.source === 'battle_pass' ? 'Pase' : 'Tienda'})</option>`
  ).join('');
  const emblemOptions = AOG_EMBLEMS.map(
    (em) => `<option value="${em.id}">${em.icon} ${en ? em.nameEn : em.nameEs}</option>`
  ).join('');

  container.innerHTML = `
    <div class="admin-split">
      <form id="form-admin-promo" class="admin-panel-card">
        <h3>${en ? 'Create / Update Promo Code' : 'Crear / Actualizar Código Promocional'}</h3>
        <div class="form-grid-2">
          <div class="field">
            <label>${en ? 'Code' : 'Código'}</label>
            <input id="promo-code" class="input" required placeholder="ECLIPSE2026" style="font-family:var(--font-mono);text-transform:uppercase" />
          </div>
          <div class="field">
            <label>${en ? 'Display Title' : 'Título del Regalo'}</label>
            <input id="promo-title" class="input" required placeholder="Regalo Temporada I: Eclipse" />
          </div>
        </div>
        <div class="form-grid-2">
          <div class="field">
            <label>${en ? 'Essence Reward (◈)' : 'Esencia Divina (◈)'}</label>
            <input id="promo-essence" class="input" type="number" min="0" step="50" value="500" />
          </div>
          <div class="field">
            <label>${en ? 'Ambrosia Reward (✦)' : 'Ambrosía (✦)'}</label>
            <input id="promo-ambrosia" class="input" type="number" min="0" step="10" value="0" />
          </div>
        </div>
        <div class="form-grid-2">
          <div class="field">
            <label>${en ? 'Skin Reward (Optional)' : 'Aspecto / Skin (Opcional)'}</label>
            <select id="promo-skin" class="select">
              <option value="">— ${en ? 'None' : 'Ninguna'} —</option>
              ${skinOptions}
            </select>
          </div>
          <div class="field">
            <label>${en ? 'Emblem (Optional)' : 'Emblema (Opcional)'}</label>
            <select id="promo-emblem" class="select">
              <option value="">— ${en ? 'None' : 'Ninguno'} —</option>
              ${emblemOptions}
            </select>
          </div>
        </div>
        <div class="form-grid-2">
          <div class="field">
            <label>${en ? 'Max Uses (blank = unlimited)' : 'Máx. usos (vacío = ilimitado)'}</label>
            <input id="promo-max" class="input" type="number" min="1" placeholder="500" />
          </div>
          <div class="field">
            <label>${en ? 'Trial Runes (🎟️)' : 'Runas de Prueba (🎟️)'}</label>
            <input id="promo-runes" class="input" type="number" min="0" step="1" value="0" />
          </div>
        </div>
        <div class="admin-check-row">
          <label>
            <input id="promo-bp" type="checkbox" />
            👑 ${en ? 'Include Olympus Battle Pass T1' : 'Incluir Pase del Olimpo · Temporada I'}
          </label>
          <label>
            <input id="promo-active" type="checkbox" checked />
            ${en ? 'Active (redeemable now)' : 'Activo (canjeable ahora)'}
          </label>
        </div>
        <button type="submit" class="btn btn-primary">${en ? 'Save Promo Code' : 'Guardar Código'}</button>
      </form>

      <div class="admin-panel-card">
        <h3>${en ? 'Promo Codes' : 'Códigos Registrados'} (${state.promos.length})</h3>
        ${state.promos
          .map(
            (c) => `
          <div class="admin-list-item">
            <div class="admin-list-head">
              <code style="font-size:0.95rem;color:var(--cyan)">${esc(c.code)}</code>
              <span class="tag ${c.active ? 'tag-live' : 'tag-danger'}">${c.active ? 'ACTIVO' : 'INACTIVO'}</span>
            </div>
            <p style="font-size:0.84rem">${esc(c.title)} · <code>${esc(JSON.stringify(c.reward_payload))}</code></p>
            <span style="font-family:var(--font-mono);font-size:0.74rem;color:var(--text-muted)">
              ${en ? 'Uses' : 'Usos'}: ${c.used_count || 0}${c.max_uses ? ` / ${c.max_uses}` : ' / ∞'}
            </span>
          </div>
        `
          )
          .join('')}
      </div>
    </div>
  `;

  document.getElementById('form-admin-promo')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const rewardPayload = {};
    const ess = Number(document.getElementById('promo-essence').value) || 0;
    const amb = Number(document.getElementById('promo-ambrosia').value) || 0;
    const runes = Number(document.getElementById('promo-runes').value) || 0;
    const skinId = document.getElementById('promo-skin').value;
    const emblemId = document.getElementById('promo-emblem').value;
    const bp = document.getElementById('promo-bp').checked;

    if (ess > 0) rewardPayload.essence = ess;
    if (amb > 0) rewardPayload.ambrosiaFragments = amb;
    if (runes > 0) rewardPayload.trialRunes = runes;
    if (skinId) rewardPayload.skinId = skinId;
    if (emblemId) rewardPayload.emblemId = emblemId;
    if (bp) rewardPayload.battlePassPremium = true;

    if (Object.keys(rewardPayload).length === 0) {
      showToast(en ? 'Add at least one reward to this promo code.' : 'Agrega al menos una recompensa al código.', 'warn');
      return;
    }

    const maxVal = document.getElementById('promo-max').value.trim();
    const res = await adminUpsertPromo(session, {
      code: document.getElementById('promo-code').value,
      title: document.getElementById('promo-title').value,
      rewardPayload,
      maxUses: maxVal ? Number(maxVal) : null,
      active: document.getElementById('promo-active').checked,
    });
    if (res.ok) {
      showToast(en ? 'Promo code saved!' : '¡Código promocional guardado!');
      await refreshAll();
    } else {
      showToast(res.error || 'Error', 'err');
    }
  });
}

function renderDeletionsTab(container) {
  const en = isEn();
  container.innerHTML = `
    <div class="admin-panel-card">
      <h3>${en ? 'Google Play Account Deletion Requests' : 'Solicitudes de Eliminación de Cuenta (Google Play)'} (${state.deletions.length})</h3>
      ${
        !state.deletions.length
          ? `<p>${en ? 'No deletion requests received.' : 'No hay solicitudes pendientes.'}</p>`
          : state.deletions
              .map(
                (r) => `
          <div class="admin-list-item">
            <div class="admin-list-head">
              <strong><code>${esc(r.ticket_code)}</code> · ${esc(r.player_code)}</strong>
              <span class="tag ${r.status === 'completed' ? 'tag-live' : 'tag-amber'}">${esc(r.status)}</span>
            </div>
            <p style="font-size:0.84rem">${esc(r.email)} ${r.reason ? `— "${esc(r.reason)}"` : ''}</p>
            <div class="admin-row-actions">
              <button type="button" class="btn btn-sm btn-ghost" data-del-status="processing" data-del-id="${esc(r.id)}">${en ? 'Mark Processing' : 'En Proceso'}</button>
              <button type="button" class="btn btn-sm btn-primary" data-del-status="completed" data-del-id="${esc(r.id)}">${en ? 'Mark Completed' : 'Completada'}</button>
            </div>
          </div>
        `
              )
              .join('')
      }
    </div>
  `;

  container.querySelectorAll('[data-del-id]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await adminUpdateDeletionStatus(session, btn.getAttribute('data-del-id'), btn.getAttribute('data-del-status'));
      showToast(en ? 'Deletion ticket updated.' : 'Estado de solicitud actualizado.');
      await refreshAll();
    });
  });
}

function init() {
  mountShell({ root: '../', active: 'admin' });

  document.getElementById('form-admin-login')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('admin-login-err');
    errEl.classList.add('hidden');
    const email = document.getElementById('admin-email').value;
    const pass = document.getElementById('admin-pass').value;
    const res = await adminSignIn(email, pass);
    if (!res.ok) {
      errEl.textContent = res.notConfigured
        ? 'Configura primero supabaseUrl y supabasePublishableKey en config.js, o entra en Modo Vista Previa Local.'
        : res.error;
      errEl.classList.remove('hidden');
      return;
    }
    session = res.session;
    await refreshAll();
  });

  document.getElementById('btn-admin-demo')?.addEventListener('click', async () => {
    session = adminEnterDemoMode();
    await refreshAll();
  });

  document.getElementById('btn-admin-logout')?.addEventListener('click', () => {
    adminSignOut();
    session = null;
    renderAuthView();
  });

  document.getElementById('btn-admin-refresh')?.addEventListener('click', () => refreshAll());

  document.querySelectorAll('.admin-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.getAttribute('data-tab');
      renderWorkspace();
    });
  });

  if (session) refreshAll();
  else renderAuthView();

  onLangChange(() => {
    if (session) renderWorkspace();
    else renderAuthView();
  });
}

init();
