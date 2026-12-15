import { SITE_CONFIG } from '../../config.js';
import { WEB_SHOP_PRODUCTS } from '../data/aogData.js';
import { isEn, onLangChange } from '../i18n.js';
import { mountShell } from '../shell.js';
import { verifyWebShopPlayer } from '../supabaseClient.js';

let activeCategory = 'all';
let verifiedPlayer = null;
let selectedProduct = null;

function formatCop(val) {
  return `$${Number(val).toLocaleString('es-CO')} COP`;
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
    .map(
      (p) => `
      <article class="shop-card">
        <div class="shop-card-top">
          <span class="tag tag-gold">${en ? p.badgeEn : p.badgeEs}</span>
          <span class="shop-sku">${p.sku}</span>
        </div>
        <h3>${en ? p.nameEn : p.nameEs}</h3>
        <p>${en ? p.descEn : p.descEs}</p>
        <div class="shop-card-foot">
          <div class="shop-price-stack">
            <strong>$${p.usd.toFixed(2)} USD</strong>
            <span>≈ ${formatCop(p.cop)}</span>
          </div>
          <button type="button" class="btn btn-sm btn-gold" data-buy-sku="${p.sku}">
            ${en ? 'Select' : 'Elegir'}
          </button>
        </div>
      </article>
    `
    )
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

  if (!verifiedPlayer) {
    const verifyStatus = document.getElementById('player-verify-status');
    verifyStatus.className = 'notice warn verify-status';
    verifyStatus.textContent = en
      ? 'Please enter and verify your Player ID (AOG-XXXX-XXXX) first so we know which Inbox to deliver your purchase to.'
      : 'Primero ingresa y verifica tu ID de Jugador (AOG-XXXX-XXXX) para saber a qué Buzón entregar tu compra.';
    verifyStatus.classList.remove('hidden');
    document.getElementById('shop-player-id')?.focus();
    return;
  }

  summaryEl.innerHTML = `
    <div class="admin-list-item">
      <div class="admin-list-head">
        <strong>${en ? selectedProduct.nameEn : selectedProduct.nameEs}</strong>
        <span class="tag tag-gold">$${selectedProduct.usd.toFixed(2)} USD · ≈ ${formatCop(selectedProduct.cop)}</span>
      </div>
      <p style="font-size:0.84rem">${en ? 'Delivering to Player ID:' : 'Entrega al ID de Jugador:'} <code>${verifiedPlayer.player_code}</code> (${verifiedPlayer.display_name})</p>
      <p style="font-size:0.78rem;color:var(--text-muted)">SKU: ${selectedProduct.sku}</p>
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
      ? `Gateway ready (${provider}): connect your Wompi / MercadoPago / Stripe Supabase Edge Function in config.js (webShopCheckoutEndpoint) to process live orders and deposit directly into player_inbox.`
      : `Pasarela lista (${provider}): conecta tu Supabase Edge Function de Wompi / MercadoPago / Stripe en config.js (webShopCheckoutEndpoint) para cobrar en vivo y depositar automáticamente en player_inbox.`;
    noticeEl.classList.remove('hidden');
    return;
  }

  const target = `${SITE_CONFIG.webShopCheckoutEndpoint}?provider=${encodeURIComponent(provider)}&sku=${encodeURIComponent(
    selectedProduct.sku
  )}&player_code=${encodeURIComponent(verifiedPlayer.player_code)}`;
  window.location.href = target;
}

function init() {
  mountShell({ root: '../../', active: 'shop' });

  const input = document.getElementById('shop-player-id');
  const statusEl = document.getElementById('player-verify-status');

  document.getElementById('btn-verify-player')?.addEventListener('click', async () => {
    const en = isEn();
    const val = (input?.value || '').trim().toUpperCase();
    statusEl.classList.remove('hidden');
    statusEl.className = 'notice verify-status';
    statusEl.textContent = en ? 'Checking Player ID...' : 'Verificando ID de Jugador...';

    const res = await verifyWebShopPlayer(val);
    if (res.invalidFormat) {
      verifiedPlayer = null;
      statusEl.className = 'notice err verify-status';
      statusEl.textContent = en
        ? 'Invalid format. Use AOG-XXXX-XXXX (find it inside the game under Account -> Player ID).'
        : 'Formato inválido. Usa el formato AOG-XXXX-XXXX (encuéntralo en el juego en Cuenta → ID Jugador).';
      return;
    }
    if (!res.found) {
      verifiedPlayer = null;
      statusEl.className = 'notice err verify-status';
      statusEl.textContent = en
        ? `Player ID "${val}" was not found in cloud saves yet. Open the game once while online so your profile syncs.`
        : `No encontramos el ID "${val}" en la nube todavía. Abre el juego una vez con internet para sincronizar tu perfil.`;
      return;
    }

    verifiedPlayer = res;
    statusEl.className = 'notice ok verify-status';
    statusEl.textContent = en
      ? `Verified: ${res.player_code} · ${res.display_name}${res.demo ? ' (Preview Mode)' : ''}`
      : `Jugador verificado: ${res.player_code} · ${res.display_name}${res.demo ? ' (Modo Vista Previa)' : ''}`;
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

  renderCatalog();
  onLangChange(() => renderCatalog());
}

init();
