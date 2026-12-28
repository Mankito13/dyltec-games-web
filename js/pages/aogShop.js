import { SITE_CONFIG } from '../../config.js?v=20261216';
import { WEB_SHOP_PRODUCTS } from '../data/aogData.js';
import { isEn, onLangChange } from '../i18n.js';
import { mountShell } from '../shell.js';
import {
  fetchPlayerAccountData,
  getPlayerSession,
  isSupabaseConfigured,
  playerEnterDemoAccount,
  playerSignIn,
  playerSignOut,
  playerSignUp,
} from '../supabaseClient.js';

let activeCategory = 'all';
let authTab = 'signin'; // 'signin' | 'signup'
let currentAccount = null;
let selectedProduct = null;

function formatCop(val) {
  return `$${Number(val).toLocaleString('es-CO')} COP`;
}

function isProductOwned(sku) {
  if (!currentAccount) return false;
  if (sku === 'aog_remove_ads_pass') return Boolean(currentAccount.removeAds);
  if (sku === 'aog_starter_bundle') return Boolean(currentAccount.starterBundle);
  if (sku === 'aog_battlepass_t1') return Boolean(currentAccount.battlePassPremium);
  if (sku.startsWith('aog_skin_')) {
    const skinId = sku.replace('aog_skin_', '');
    return Boolean(currentAccount.unlockedSkins?.[skinId]);
  }
  if (sku.startsWith('aog_god_')) {
    const godId = sku.replace('aog_god_', '');
    return Boolean(currentAccount.unlockedGods?.[godId]);
  }
  return false;
}

function showAuthNotice(text, tone = 'warn') {
  const el = document.getElementById('shop-auth-status');
  if (!el) return;
  el.className = `notice ${tone} verify-status`;
  el.textContent = text;
  el.classList.remove('hidden');
}

function hideAuthNotice() {
  document.getElementById('shop-auth-status')?.classList.add('hidden');
}

function renderAuthCard() {
  const en = isEn();
  const loggedOutEl = document.getElementById('shop-auth-logged-out');
  const loggedInEl = document.getElementById('shop-auth-logged-in');
  const isSignedIn = Boolean(currentAccount && currentAccount.ok);

  loggedOutEl?.classList.toggle('hidden', isSignedIn);
  loggedInEl?.classList.toggle('hidden', !isSignedIn);

  if (!isSignedIn) {
    const isSignIn = authTab === 'signin';
    document.getElementById('btn-shop-tab-signin')?.classList.toggle('active', isSignIn);
    document.getElementById('btn-shop-tab-signup')?.classList.toggle('active', !isSignIn);
    const submitBtn = document.getElementById('btn-shop-auth-submit');
    if (submitBtn) {
      submitBtn.textContent = isSignIn
        ? en ? 'Sign In to Shop' : 'Entrar a la Tienda'
        : en ? 'Create Account' : 'Crear Cuenta';
    }
    const passInput = document.getElementById('shop-auth-password');
    if (passInput) {
      passInput.autocomplete = isSignIn ? 'current-password' : 'new-password';
    }
    const demoBtn = document.getElementById('btn-shop-demo-login');
    demoBtn?.classList.toggle('hidden', isSupabaseConfigured());
    return;
  }

  const avatarEl = document.getElementById('shop-acc-avatar');
  const nameEl = document.getElementById('shop-acc-name');
  const emailEl = document.getElementById('shop-acc-email');
  const codeEl = document.getElementById('shop-acc-code');
  const statsEl = document.getElementById('shop-acc-stats');
  const accNoticeEl = document.getElementById('shop-acc-notice');

  const displayName = currentAccount.displayName || currentAccount.email.split('@')[0];
  if (avatarEl) avatarEl.textContent = displayName.slice(0, 2).toUpperCase();
  if (nameEl) {
    nameEl.textContent = currentAccount.demo
      ? `${displayName} · ${en ? 'Preview Mode' : 'Vista Previa'}`
      : displayName;
  }
  if (emailEl) emailEl.textContent = currentAccount.email;
  if (codeEl) {
    codeEl.textContent = currentAccount.playerCode
      ? `ID: ${currentAccount.playerCode}`
      : en
        ? 'No cloud save yet'
        : 'Sin partida sincronizada aún';
  }

  const unlockedCount = Object.values(currentAccount.unlockedGods || {}).filter(Boolean).length;
  const skinsCount = Object.values(currentAccount.unlockedSkins || {}).filter(Boolean).length;
  if (statsEl) {
    statsEl.innerHTML = `
      <span class="shop-stat-chip accent-gold">${en ? 'Essence' : 'Esencia'}: <strong>◈ ${Number(currentAccount.essence || 0).toLocaleString()}</strong></span>
      <span class="shop-stat-chip accent-rose">${en ? 'Ambrosia' : 'Ambrosía'}: <strong>✦ ${Number(currentAccount.ambrosiaFragments || 0).toLocaleString()}</strong></span>
      <span class="shop-stat-chip">${en ? 'Gods' : 'Dioses'}: <strong>${unlockedCount} / 11</strong></span>
      <span class="shop-stat-chip">${en ? 'Skins T1' : 'Aspectos T1'}: <strong>${skinsCount} / 6</strong></span>
      <span class="shop-stat-chip accent-cyan">${en ? 'Inbox' : 'Buzón'}: <strong>${currentAccount.unclaimedInbox || 0}</strong></span>
      ${
        currentAccount.battlePassPremium
          ? `<span class="shop-stat-chip" style="border-color:rgba(245,196,81,0.45)"><strong style="color:#f5c451">👑 ${en ? `Olympus Pass · Lv.${currentAccount.battlePassLevel || 1}` : `Pase Olimpo · Nv.${currentAccount.battlePassLevel || 1}`}</strong></span>`
          : ''
      }
      ${
        currentAccount.removeAds
          ? `<span class="shop-stat-chip" style="border-color:rgba(74,222,128,0.35)"><strong style="color:#4ade80">✓ ${en ? 'Remove-Ads Active' : 'Sin Anuncios Activo'}</strong></span>`
          : ''
      }
    `;
  }

  if (accNoticeEl) {
    if (!currentAccount.hasCloudSave && !currentAccount.demo) {
      accNoticeEl.className = 'notice warn verify-status';
      accNoticeEl.textContent = en
        ? 'Tip: Open Ascension of Gods once and sign in with this same email so your progress syncs with your purchases.'
        : 'Consejo: Abre Ascension of Gods e inicia sesión con este mismo correo para que tus compras se entreguen directo a tu Buzón.';
      accNoticeEl.classList.remove('hidden');
    } else {
      accNoticeEl.classList.add('hidden');
    }
  }
}

function renderCatalog() {
  const grid = document.getElementById('web-shop-grid');
  if (!grid) return;
  const en = isEn();
  const list =
    activeCategory === 'all'
      ? WEB_SHOP_PRODUCTS
      : WEB_SHOP_PRODUCTS.filter((p) => p.category === activeCategory);

  grid.innerHTML = list
    .map((p) => {
      const owned = isProductOwned(p.sku);
      const isEclipse = Boolean(p.isBattlePass || p.category === 'skins' || p.category === 'fragments');
      const artHtml = p.art
        ? `<div class="shop-card-visual${p.isBattlePass ? ' is-bp' : ''}"${p.accent ? ` style="--card-accent:${p.accent}"` : ''}>
             <img src="../../assets/art/${p.art}" alt="${en ? p.nameEn : p.nameEs}" loading="lazy" />
           </div>`
        : '';
      return `
      <article class="shop-card${owned ? ' is-owned' : ''}${isEclipse ? ' is-eclipse' : ''}">
        <div class="shop-card-top">
          <span class="tag ${p.category === 'fragments' || p.category === 'skins' ? 'tag-rose' : 'tag-gold'}">${en ? p.badgeEn : p.badgeEs}</span>
          <span class="shop-sku">${p.sku}</span>
        </div>
        ${artHtml}
        <h3>${en ? p.nameEn : p.nameEs}</h3>
        <p>${en ? p.descEn : p.descEs}</p>
        <div class="shop-card-foot">
          <div class="shop-price-stack">
            <strong>$${p.usd.toFixed(2)} USD</strong>
            <span>≈ ${formatCop(p.cop)}</span>
          </div>
          ${
            owned
              ? `<span class="shop-owned-pill">✓ ${en ? 'Already Owned' : 'Ya en tu cuenta'}</span>`
              : `<button type="button" class="btn btn-sm btn-gold" data-buy-sku="${p.sku}">${en ? 'Select' : 'Elegir'}</button>`
          }
        </div>
      </article>
    `;
    })
    .join('');

  grid.querySelectorAll('[data-buy-sku]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sku = btn.getAttribute('data-buy-sku');
      selectedProduct = WEB_SHOP_PRODUCTS.find((p) => p.sku === sku);
      openCheckoutModal();
    });
  });
}

function openCheckoutModal() {
  const modal = document.getElementById('checkout-modal');
  const summaryEl = document.getElementById('checkout-summary');
  const noticeEl = document.getElementById('checkout-notice');
  if (!modal || !selectedProduct) return;
  const en = isEn();

  if (!currentAccount || !currentAccount.ok) {
    showAuthNotice(
      en
        ? 'Sign in with your Ascension of Gods account first so your purchase is delivered securely to your Inbox.'
        : 'Primero inicia sesión con tu cuenta de Ascension of Gods para entregar tu compra de forma segura a tu Buzón.',
      'warn'
    );
    document.getElementById('shop-auth-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    document.getElementById('shop-auth-email')?.focus();
    return;
  }

  summaryEl.innerHTML = `
    <div class="admin-list-item">
      <div class="admin-list-head">
        <strong>${en ? selectedProduct.nameEn : selectedProduct.nameEs}</strong>
        <span class="tag tag-gold">$${selectedProduct.usd.toFixed(2)} USD · ≈ ${formatCop(selectedProduct.cop)}</span>
      </div>
      <p style="font-size:0.84rem">${en ? 'Verified Account:' : 'Cuenta verificada:'} <strong>${currentAccount.email}</strong>${currentAccount.playerCode ? ` (<code>${currentAccount.playerCode}</code>)` : ''}</p>
      <p style="font-size:0.78rem;color:var(--text-muted)">SKU: ${selectedProduct.sku} · ${en ? 'Delivery: In-game Inbox' : 'Entrega: Buzón dentro del juego'}</p>
    </div>
  `;
  noticeEl.classList.add('hidden');
  modal.classList.remove('hidden');
}

function triggerGateway(provider) {
  const noticeEl = document.getElementById('checkout-notice');
  const en = isEn();
  if (!SITE_CONFIG.webShopCheckoutEndpoint) {
    noticeEl.className = 'notice warn';
    noticeEl.textContent = en
      ? `Gateway ready (${provider}): connect your Wompi / MercadoPago / Stripe Supabase Edge Function in config.js (webShopCheckoutEndpoint) to process live orders for ${currentAccount.email} and deposit directly into player_inbox.`
      : `Pasarela lista (${provider}): conecta tu Supabase Edge Function de Wompi / MercadoPago / Stripe en config.js (webShopCheckoutEndpoint) para cobrar en vivo a ${currentAccount.email} y depositar automáticamente en player_inbox.`;
    noticeEl.classList.remove('hidden');
    return;
  }

  const target = `${SITE_CONFIG.webShopCheckoutEndpoint}?provider=${encodeURIComponent(provider)}&sku=${encodeURIComponent(
    selectedProduct.sku
  )}&user_id=${encodeURIComponent(currentAccount.userId)}&player_code=${encodeURIComponent(
    currentAccount.playerCode || ''
  )}`;
  window.location.href = target;
}

async function handleAuthSubmit(e) {
  e.preventDefault();
  const en = isEn();
  const email = document.getElementById('shop-auth-email')?.value || '';
  const password = document.getElementById('shop-auth-password')?.value || '';
  const submitBtn = document.getElementById('btn-shop-auth-submit');

  if (submitBtn) submitBtn.disabled = true;
  showAuthNotice(en ? 'Authenticating...' : 'Verificando cuenta...', '');

  const res = authTab === 'signin' ? await playerSignIn(email, password) : await playerSignUp(email, password);
  if (submitBtn) submitBtn.disabled = false;

  if (!res.ok) {
    if (res.alreadyRegistered) {
      authTab = 'signin';
      renderAuthCard();
      document.getElementById('shop-auth-password')?.focus();
      showAuthNotice(
        en
          ? 'An account already exists with that email. We switched you to "Sign In" — enter your password.'
          : 'Ya existe una cuenta registrada con ese correo. Cambiamos a «Iniciar Sesión» — ingresa tu contraseña.',
        'warn'
      );
      return;
    }
    if (res.code === 'email_rate_limit') {
      showAuthNotice(
        en
          ? 'Supabase free email limit reached (2/hour). Disable "Confirm email" in Supabase → Authentication → Providers → Email for instant signup.'
          : 'Límite de correos gratuitos de Supabase alcanzado (2/hora). Desactiva "Confirm email" en Supabase → Authentication → Providers → Email para registro inmediato.',
        'warn'
      );
      return;
    }
    if (res.code === 'email_not_confirmed') {
      showAuthNotice(
        en
          ? 'Your email is not confirmed yet. Check your inbox (or disable "Confirm email" in Supabase Auth).'
          : 'Tu correo aún no está confirmado. Revisa tu bandeja de entrada (o desactiva "Confirm email" en Supabase Auth).',
        'warn'
      );
      return;
    }
    if (res.code === 'invalid_credentials') {
      showAuthNotice(
        en
          ? 'Incorrect email or password. If you have not created an account yet, switch to "Create Account".'
          : 'Correo o contraseña incorrectos. Si aún no tienes cuenta, cambia a «Crear Cuenta».',
        'err'
      );
      return;
    }
    if (res.code === 'weak_input') {
      showAuthNotice(
        en
          ? 'Enter a valid email and a password of at least 6 characters.'
          : 'Ingresa un correo válido y una contraseña de al menos 6 caracteres.',
        'err'
      );
      return;
    }
    showAuthNotice(res.error || (en ? 'Authentication failed.' : 'Error al autenticar.'), 'err');
    return;
  }

  if (res.pendingConfirmation) {
    showAuthNotice(
      en
        ? `Confirmation link sent to ${res.email}. Confirm your email and then Sign In.`
        : `Te enviamos un enlace de confirmación a ${res.email}. Confírmalo y luego inicia sesión.`,
      'ok'
    );
    authTab = 'signin';
    renderAuthCard();
    return;
  }

  const passEl = document.getElementById('shop-auth-password');
  if (passEl) passEl.value = '';
  hideAuthNotice();
  currentAccount = res.account;
  renderAuthCard();
  renderCatalog();
}

async function restoreSession() {
  const existing = getPlayerSession();
  if (!existing) {
    currentAccount = null;
    renderAuthCard();
    renderCatalog();
    return;
  }
  const account = await fetchPlayerAccountData(existing);
  currentAccount = account?.ok ? account : null;
  renderAuthCard();
  renderCatalog();
}

function init() {
  mountShell({ root: '../../', active: 'shop' });

  document.getElementById('btn-shop-tab-signin')?.addEventListener('click', () => {
    authTab = 'signin';
    hideAuthNotice();
    renderAuthCard();
  });
  document.getElementById('btn-shop-tab-signup')?.addEventListener('click', () => {
    authTab = 'signup';
    hideAuthNotice();
    renderAuthCard();
  });
  document.getElementById('shop-auth-form')?.addEventListener('submit', handleAuthSubmit);

  document.getElementById('btn-shop-demo-login')?.addEventListener('click', async () => {
    const res = await playerEnterDemoAccount();
    if (res.ok) {
      hideAuthNotice();
      currentAccount = res.account;
      renderAuthCard();
      renderCatalog();
    }
  });

  document.getElementById('btn-shop-refresh-account')?.addEventListener('click', async () => {
    const btn = document.getElementById('btn-shop-refresh-account');
    if (btn) btn.disabled = true;
    const fresh = await fetchPlayerAccountData();
    if (btn) btn.disabled = false;
    if (fresh?.ok) {
      currentAccount = fresh;
      renderAuthCard();
      renderCatalog();
    }
  });

  document.getElementById('btn-shop-signout')?.addEventListener('click', () => {
    playerSignOut();
    currentAccount = null;
    authTab = 'signin';
    hideAuthNotice();
    renderAuthCard();
    renderCatalog();
  });

  document.querySelectorAll('.shop-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.getAttribute('data-cat') || 'all';
      document.querySelectorAll('.shop-tab').forEach((b) => b.classList.toggle('active', b === btn));
      renderCatalog();
    });
  });

  const modal = document.getElementById('checkout-modal');
  document.getElementById('btn-checkout-close')?.addEventListener('click', () => modal?.classList.add('hidden'));
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
  });
  document.getElementById('btn-pay-wompi')?.addEventListener('click', () => triggerGateway('wompi'));
  document.getElementById('btn-pay-mp')?.addEventListener('click', () => triggerGateway('mercadopago'));
  document.getElementById('btn-pay-stripe')?.addEventListener('click', () => triggerGateway('stripe'));

  restoreSession();
  onLangChange(() => {
    renderAuthCard();
    renderCatalog();
  });
}

init();
