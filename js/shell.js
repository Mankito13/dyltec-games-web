// Shared Responsive Navigation Bar, Inline Vector DT Emblem, ES/EN Switcher & Studio Footer

import { SITE_CONFIG } from '../config.js?v=20261216';
import { applyTranslations, getLang, setLang } from './i18n.js';

export function buildDtEmblemSvg(className = 'nav-brand-svg') {
  return `
    <svg class="${className}" viewBox="0 0 240 220" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="dyltec-nav-d" x1="20" y1="20" x2="120" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFFFFF" />
          <stop offset="100%" stop-color="#B8C5D4" />
        </linearGradient>
        <linearGradient id="dyltec-nav-t" x1="90" y1="20" x2="215" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFFFFF" />
          <stop offset="100%" stop-color="#CFD6E0" />
        </linearGradient>
      </defs>
      <polygon points="22.2,21 113.4,74.6 88.5,89.5 40.5,61" fill="url(#dyltec-nav-d)" />
      <polygon points="41,75.7 65.8,89.5 65.8,151.5 100.7,130.5 106.2,115 126.1,102.8 126.1,130.5 116.1,148.7 41.5,195.7" fill="url(#dyltec-nav-d)" />
      <polygon points="85.2,102.3 217.8,21 199,82.9 181.9,94.5 181.9,159.2 138.2,199 138.2,120.6 133.3,122.7 133.3,109.4 150.4,98.9 150.4,169.7 168.1,155.5 168.1,87.3 188,75.2 195.2,50.3 97.3,109.8 97.3,120.5 85.2,127.7" fill="url(#dyltec-nav-t)" />
      <polyline points="22.2,21 113.4,74.6" stroke="#00E5FF" stroke-width="3" opacity="0.65" />
      <polyline points="217.8,21 85.2,102.3" stroke="#FF9100" stroke-width="3" opacity="0.65" />
    </svg>
  `;
}

export function mountShell({ root = './', active = 'home' } = {}) {
  const headerMount = document.getElementById('site-header-mount');
  const footerMount = document.getElementById('site-footer-mount');
  const r = root.endsWith('/') ? root : `${root}/`;

  if (headerMount) {
    headerMount.innerHTML = `
      <header class="site-header">
        <div class="container nav-inner">
          <a href="${r}" class="nav-brand" aria-label="DYLTEC Games">
            ${buildDtEmblemSvg('nav-brand-svg')}
            <span class="nav-brand-wordmark">
              <span class="nav-brand-name">DYLTEC</span>
              <span class="nav-brand-sub">GAMES</span>
            </span>
          </a>

          <nav class="nav-links" aria-label="Primary">
            <a href="${r}" class="nav-link ${active === 'home' ? 'active' : ''}" data-i18n="nav.studio">Estudio</a>
            <a href="${r}ascension-of-gods/" class="nav-link ${active === 'aog' ? 'active' : ''}" data-i18n="nav.aog">Ascension of Gods</a>
            <a href="${r}ascension-of-gods/shop/" class="nav-link ${active === 'shop' ? 'active' : ''}" data-i18n="nav.shop">Web Shop</a>
            <a href="${r}#noticias" class="nav-link" data-i18n="nav.news">Noticias</a>
            <a href="${r}admin/" class="nav-link ${active === 'admin' ? 'active' : ''}" data-i18n="nav.admin">Admin</a>
          </nav>

          <div class="nav-actions">
            <div class="lang-switch" role="group" aria-label="Language">
              <button type="button" data-set-lang="es" class="${getLang() === 'es' ? 'active' : ''}">ES</button>
              <button type="button" data-set-lang="en" class="${getLang() === 'en' ? 'active' : ''}">EN</button>
            </div>
            <a href="${r}ascension-of-gods/shop/" class="btn btn-sm btn-primary btn-nav-shop" data-i18n="nav.shop">Web Shop</a>
            <button type="button" id="btn-mobile-menu" class="nav-burger" aria-label="Menu" aria-expanded="false">☰</button>
          </div>
        </div>
      </header>
      <div id="mobile-drawer" class="mobile-drawer" aria-hidden="true">
        <a href="${r}" class="nav-link ${active === 'home' ? 'active' : ''}" data-i18n="nav.studio">Estudio</a>
        <a href="${r}ascension-of-gods/" class="nav-link ${active === 'aog' ? 'active' : ''}" data-i18n="nav.aog">Ascension of Gods</a>
        <a href="${r}ascension-of-gods/shop/" class="nav-link ${active === 'shop' ? 'active' : ''}" data-i18n="nav.shop">Web Shop</a>
        <a href="${r}#noticias" class="nav-link" data-i18n="nav.news">Noticias</a>
        <a href="${r}admin/" class="nav-link ${active === 'admin' ? 'active' : ''}" data-i18n="nav.admin">Admin</a>
      </div>
    `;

    const burger = document.getElementById('btn-mobile-menu');
    const drawer = document.getElementById('mobile-drawer');
    burger?.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(open));
      drawer.setAttribute('aria-hidden', String(!open));
    });
    drawer?.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.classList.remove('open');
        burger?.setAttribute('aria-expanded', 'false');
      });
    });

    headerMount.querySelectorAll('[data-set-lang]').forEach((btn) => {
      btn.addEventListener('click', () => setLang(btn.getAttribute('data-set-lang')));
    });
  }

  if (footerMount) {
    footerMount.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid">
            <div>
              <a href="${r}" class="nav-brand">
                ${buildDtEmblemSvg('nav-brand-svg')}
                <span class="nav-brand-wordmark">
                  <span class="nav-brand-name">DYLTEC</span>
                  <span class="nav-brand-sub">GAMES</span>
                </span>
              </a>
              <p class="footer-brand-desc" data-i18n="footer.desc"></p>
            </div>

            <div class="footer-col">
              <h4 data-i18n="footer.colStudio">Estudio</h4>
              <ul>
                <li><a href="${r}" data-i18n="footer.home">Inicio DYLTEC Games</a></li>
                <li><a href="${r}#juegos" data-i18n="nav.games">Juegos</a></li>
                <li><a href="${r}#noticias" data-i18n="footer.news">Noticias y Devlogs</a></li>
                <li><a href="${r}admin/" data-i18n="footer.adminPanel">Panel de Estudio</a></li>
              </ul>
            </div>

            <div class="footer-col">
              <h4 data-i18n="footer.colGame">Ascension of Gods</h4>
              <ul>
                <li><a href="${r}ascension-of-gods/" data-i18n="footer.overview">Página del Juego</a></li>
                <li><a href="${r}ascension-of-gods/shop/" data-i18n="footer.webShop">Tienda Web Oficial</a></li>
                <li><a href="${r}ascension-of-gods/#panteon">10 Dioses del Panteón</a></li>
                <li><a href="${r}ascension-of-gods/#biomas">Biomas y Jefes</a></li>
              </ul>
            </div>

            <div class="footer-col">
              <h4 data-i18n="footer.colLegal">Legal y Soporte</h4>
              <ul>
                <li><a href="${r}ascension-of-gods/privacy/" data-i18n="footer.privacy">Política de Privacidad</a></li>
                <li><a href="${r}ascension-of-gods/delete-account/" data-i18n="footer.deleteAccount">Eliminar Cuenta y Datos</a></li>
                <li><a href="${r}app-ads.txt" data-i18n="footer.appAds">app-ads.txt (AdMob)</a></li>
                <li><a href="mailto:${SITE_CONFIG.contactEmail}">${SITE_CONFIG.contactEmail}</a></li>
              </ul>
            </div>
          </div>

          <div class="footer-bottom">
            <span data-i18n="footer.rights"></span>
            <span data-i18n="footer.madeIn"></span>
          </div>
        </div>
      </footer>
    `;
  }

  applyTranslations();
}
