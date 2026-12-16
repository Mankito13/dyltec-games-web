import { SITE_CONFIG } from '../../config.js?v=20261216';
import { isEn, onLangChange } from '../i18n.js';
import { mountShell } from '../shell.js';
import { fetchPublishedPosts, fetchStudioGames } from '../supabaseClient.js';

let cachedGames = [];
let cachedPosts = [];

function statusBadge(status) {
  const en = isEn();
  if (status === 'live') return `<span class="tag tag-live">${en ? 'Available' : 'Disponible'}</span>`;
  if (status === 'beta') return `<span class="tag tag-beta">${en ? 'Android Beta' : 'Beta Android'}</span>`;
  if (status === 'coming_soon') return `<span class="tag tag-amber">${en ? 'Coming Soon' : 'Próximamente'}</span>`;
  return `<span class="tag">${en ? 'In Development' : 'En Desarrollo'}</span>`;
}

function catLabel(cat) {
  const en = isEn();
  const map = {
    devlog: en ? 'DEVLOG' : 'DEVLOG',
    patch_notes: en ? 'PATCH NOTES' : 'NOTAS DE PARCHE',
    event: en ? 'EVENT' : 'EVENTO',
    news: en ? 'STUDIO NEWS' : 'NOTICIA',
  };
  return map[cat] || 'DEVLOG';
}

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString(isEn() ? 'en-US' : 'es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '';
  }
}

function renderGames() {
  const grid = document.getElementById('studio-games-grid');
  if (!grid) return;
  const en = isEn();

  grid.innerHTML = cachedGames
    .map((g) => {
      const desc = en ? g.tagline_en || g.tagline_es : g.tagline_es;
      const href = g.slug === 'ascension-of-gods' ? './ascension-of-gods/' : '#contacto';
      const cta =
        g.slug === 'ascension-of-gods'
          ? en
            ? 'Open Game Page →'
            : 'Ver Página del Juego →'
          : en
          ? 'Follow Development'
          : 'Seguir Desarrollo';
      const platforms = Array.isArray(g.platforms) ? g.platforms : [];
      return `
        <article class="game-tile">
          <div class="game-tile-head">
            <h3>${g.title}</h3>
            ${statusBadge(g.status)}
          </div>
          <p>${desc}</p>
          <div class="game-platforms">
            ${platforms.map((p) => `<span class="platform-chip">${p}</span>`).join('')}
          </div>
          <div>
            <a href="${href}" class="btn btn-sm btn-ghost">${cta}</a>
          </div>
        </article>
      `;
    })
    .join('');
}

function openPostModal(post) {
  const modal = document.getElementById('article-modal');
  if (!modal) return;
  const en = isEn();
  document.getElementById('article-modal-meta').textContent = `${catLabel(post.category)} · ${formatDate(post.published_at)}`;
  document.getElementById('article-modal-title').textContent = en ? post.title_en || post.title_es : post.title_es;
  document.getElementById('article-modal-body').textContent = en
    ? post.body_en || post.summary_en || post.body_es || post.summary_es
    : post.body_es || post.summary_es;
  modal.classList.remove('hidden');
}

function renderNews() {
  const grid = document.getElementById('studio-news-grid');
  if (!grid) return;
  const en = isEn();
  const visible = cachedPosts.slice(0, 6);

  if (!visible.length) {
    grid.innerHTML = `<p>${en ? 'No announcements published yet.' : 'Aún no hay publicaciones.'}</p>`;
    return;
  }

  grid.innerHTML = visible
    .map(
      (post, idx) => `
      <article class="news-card" data-post-idx="${idx}" tabindex="0" role="button">
        <div class="news-meta">
          <span class="tag">${catLabel(post.category)}</span>
          <time datetime="${post.published_at || ''}">${formatDate(post.published_at)}</time>
        </div>
        <h3>${en ? post.title_en || post.title_es : post.title_es}</h3>
        <p>${en ? post.summary_en || post.summary_es : post.summary_es}</p>
      </article>
    `
    )
    .join('');

  grid.querySelectorAll('.news-card').forEach((card) => {
    const idx = Number(card.getAttribute('data-post-idx'));
    const open = () => visible[idx] && openPostModal(visible[idx]);
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });
}

async function init() {
  mountShell({ root: './', active: 'home' });

  const emailLink = document.getElementById('contact-email-link');
  if (emailLink) {
    emailLink.href = `mailto:${SITE_CONFIG.contactEmail}`;
    emailLink.textContent = SITE_CONFIG.contactEmail;
  }

  const modal = document.getElementById('article-modal');
  document.getElementById('btn-article-close')?.addEventListener('click', () => modal?.classList.add('hidden'));
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') modal?.classList.add('hidden');
  });

  const [games, posts] = await Promise.all([fetchStudioGames(), fetchPublishedPosts()]);
  cachedGames = games;
  cachedPosts = posts;
  renderGames();
  renderNews();

  onLangChange(() => {
    renderGames();
    renderNews();
  });
}

init();
