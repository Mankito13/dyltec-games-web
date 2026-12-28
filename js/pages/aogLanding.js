import { SITE_CONFIG } from '../../config.js?v=20261216';
import { AOG_BIOMES, AOG_GALLERY, AOG_GODS, AOG_SKINS } from '../data/aogData.js';
import { isEn, onLangChange } from '../i18n.js';
import { mountShell } from '../shell.js';
import { fetchPublishedPosts } from '../supabaseClient.js';

let selectedGodId = 'aurelius';
let aogPosts = [];

function renderSeasonSkins() {
  const grid = document.getElementById('aog-skins-grid');
  if (!grid) return;
  const en = isEn();
  grid.innerHTML = AOG_SKINS.map((s) => {
    const isBp = s.source === 'battle_pass';
    return `
      <article class="skin-showcase-card${isBp ? ' is-bp' : ''}" style="--skin-top:${s.bgTop};--skin-bot:${s.bgBot};--skin-accent:${s.accent}">
        <div class="skin-showcase-stage">
          <span class="tag ${isBp ? 'tag-gold' : 'tag-rose'}">${en ? s.badgeEn : s.badgeEs}</span>
          <img src="../assets/art/${s.art}" alt="${s.godName} · ${en ? s.nameEn : s.nameEs}" loading="lazy" />
        </div>
        <div class="skin-showcase-body">
          <span class="skin-god-eyebrow" style="color:${s.accent}">${s.godName}</span>
          <h3>${en ? s.nameEn : s.nameEs}</h3>
          <p>${en ? s.loreEn : s.loreEs}</p>
          <div class="skin-showcase-meta">
            <span>⚔ ${en ? s.weaponEn : s.weaponEs}</span>
            <span>${isBp ? (en ? 'Battle Pass T1' : 'Exclusiva Pase T1') : '200 ✦ · $4.99'}</span>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

function renderGodRoster() {
  const rosterEl = document.getElementById('aog-god-roster');
  const detailEl = document.getElementById('aog-god-detail');
  if (!rosterEl || !detailEl) return;
  const en = isEn();

  rosterEl.innerHTML = AOG_GODS.map(
    (g) => `
      <button type="button" class="god-btn ${g.id === selectedGodId ? 'active' : ''}" data-god-id="${g.id}">
        <span class="god-btn-name">${g.name}</span>
        <span class="god-btn-role">${en ? g.roleEn : g.roleEs}</span>
      </button>
    `
  ).join('');

  rosterEl.querySelectorAll('.god-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedGodId = btn.getAttribute('data-god-id');
      renderGodRoster();
    });
  });

  const god = AOG_GODS.find((g) => g.id === selectedGodId) || AOG_GODS[0];
  const st = god.stats;
  detailEl.innerHTML = `
    <div class="god-detail-top">
      <div class="god-detail-id">
        ${god.art ? `<img src="../assets/art/${god.art}" alt="${god.name}" class="god-detail-portrait" style="--god-accent:${god.accent}" />` : ''}
        <div>
          <h3 class="god-detail-name" style="color:${god.accent}">${god.name}</h3>
          <p>${en ? god.roleEn : god.roleEs}</p>
        </div>
      </div>
      <span class="tag tag-gold">${en ? god.unlockEn : god.unlockEs}</span>
    </div>
    <p class="god-detail-quote">${en ? god.quoteEn : god.quoteEs}</p>
    <div class="god-kit-list">
      <div class="god-kit-row">
        <strong>${en ? 'Starter Weapon & Lv.5 Relic' : 'Arma Inicial y Reliquia Nv.5'}</strong>
        <span>${en ? god.weaponEn : god.weaponEs}</span>
      </div>
      <div class="god-kit-row">
        <strong>${en ? 'Divine Ability' : 'Habilidad Divina'}</strong>
        <span>${en ? god.abilityEn : god.abilityEs}</span>
      </div>
    </div>
    <div class="god-stats-bars">
      <div>
        <div class="stat-meter-head"><span>${en ? 'Health' : 'Vida'}</span><span>${st.hp} ♥</span></div>
        <div class="stat-meter-track"><div class="stat-meter-fill" style="width:${(st.hp / 8) * 100}%"></div></div>
      </div>
      <div>
        <div class="stat-meter-head"><span>${en ? 'Shield' : 'Escudo'}</span><span>${st.shield} 🛡</span></div>
        <div class="stat-meter-track"><div class="stat-meter-fill" style="width:${(st.shield / 8) * 100}%"></div></div>
      </div>
      <div>
        <div class="stat-meter-head"><span>${en ? 'Mana' : 'Maná'}</span><span>${st.mana} ✦</span></div>
        <div class="stat-meter-track"><div class="stat-meter-fill" style="width:${(st.mana / 220) * 100}%"></div></div>
      </div>
      <div>
        <div class="stat-meter-head"><span>${en ? 'Speed' : 'Velocidad'}</span><span>${st.speed.toFixed(1)} m/s</span></div>
        <div class="stat-meter-track"><div class="stat-meter-fill" style="width:${(st.speed / 9.2) * 100}%"></div></div>
      </div>
    </div>
  `;
}

function renderGallery() {
  const grid = document.getElementById('aog-gallery-grid');
  if (!grid) return;
  const en = isEn();

  grid.innerHTML = AOG_GALLERY.map(
    (item, idx) => `
      <figure class="gallery-item" data-shot-idx="${idx}" tabindex="0" role="button" style="margin:0">
        <img src="${item.src}" alt="${en ? item.capEn : item.capEs}" loading="lazy" />
        <figcaption class="gallery-cap">${en ? item.capEn : item.capEs}</figcaption>
      </figure>
    `
  ).join('');

  const lightbox = document.getElementById('lightbox-modal');
  const lbImg = document.getElementById('lightbox-img');
  const lbCap = document.getElementById('lightbox-cap');

  grid.querySelectorAll('.gallery-item').forEach((el) => {
    const idx = Number(el.getAttribute('data-shot-idx'));
    const open = () => {
      const shot = AOG_GALLERY[idx];
      if (!shot || !lightbox) return;
      lbImg.src = shot.src;
      lbCap.textContent = isEn() ? shot.capEn : shot.capEs;
      lightbox.classList.remove('hidden');
    };
    el.addEventListener('click', open);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });
}

function renderBiomes() {
  const el = document.getElementById('aog-biomes-list');
  if (!el) return;
  const en = isEn();
  el.innerHTML = AOG_BIOMES.map(
    (b) => `
      <div class="biome-row">
        <div class="biome-left">
          <span class="biome-tier">T${b.tier}</span>
          <span class="biome-name">${en ? b.nameEn : b.nameEs}</span>
        </div>
        <span class="biome-boss">${b.boss}</span>
      </div>
    `
  ).join('');
}

function renderDevlogs() {
  const grid = document.getElementById('aog-devlog-grid');
  if (!grid) return;
  const en = isEn();
  const list = aogPosts.slice(0, 3);
  if (!list.length) {
    grid.innerHTML = `<p>${en ? 'Patch notes will appear here as updates ship.' : 'Las notas de parche aparecerán aquí.'}</p>`;
    return;
  }
  grid.innerHTML = list
    .map(
      (p) => `
      <article class="news-card">
        <div class="news-meta">
          <span class="tag tag-gold">${p.category.replace('_', ' ')}</span>
          <span>${new Date(p.published_at).toLocaleDateString(en ? 'en-US' : 'es-CO', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
        </div>
        <h3>${en ? p.title_en || p.title_es : p.title_es}</h3>
        <p>${en ? p.summary_en || p.summary_es : p.summary_es}</p>
      </article>
    `
    )
    .join('');
}

async function init() {
  mountShell({ root: '../', active: 'aog' });

  const playBtn = document.getElementById('btn-aog-playstore');
  if (playBtn && SITE_CONFIG.links.googlePlay) {
    playBtn.href = SITE_CONFIG.links.googlePlay;
    playBtn.target = '_blank';
    playBtn.rel = 'noopener noreferrer';
  }

  const lightbox = document.getElementById('lightbox-modal');
  document.getElementById('btn-lightbox-close')?.addEventListener('click', () => lightbox?.classList.add('hidden'));
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) lightbox.classList.add('hidden');
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') lightbox?.classList.add('hidden');
  });

  renderSeasonSkins();
  renderGodRoster();
  renderGallery();
  renderBiomes();

  aogPosts = await fetchPublishedPosts('ascension-of-gods');
  renderDevlogs();

  onLangChange(() => {
    renderSeasonSkins();
    renderGodRoster();
    renderGallery();
    renderBiomes();
    renderDevlogs();
  });
}

init();
