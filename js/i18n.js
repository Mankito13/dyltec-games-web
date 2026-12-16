// DYLTEC Games — Bilingual ES / EN Localization Engine

const LANG_KEY = 'dyltec_site_lang_v1';
const listeners = new Set();

const STRINGS = {
  es: {
    nav: {
      studio: 'Estudio',
      games: 'Juegos',
      aog: 'Ascension of Gods',
      shop: 'Web Shop',
      news: 'Noticias',
      admin: 'Admin',
      support: 'Soporte',
    },
    footer: {
      desc: 'Estudio independiente de videojuegos enfocado en acción táctica, identidad visual memorable y experiencias multiplataforma para móvil y PC.',
      colStudio: 'Estudio',
      colGame: 'Ascension of Gods',
      colLegal: 'Legal y Soporte',
      home: 'Inicio DYLTEC Games',
      news: 'Noticias y Devlogs',
      adminPanel: 'Panel de Estudio',
      overview: 'Página del Juego',
      webShop: 'Tienda Web Oficial',
      privacy: 'Política de Privacidad',
      deleteAccount: 'Eliminar Cuenta y Datos',
      appAds: 'app-ads.txt (AdMob)',
      rights: '© 2026 DYLTEC Games. Todos los derechos reservados.',
      madeIn: 'Hecho en Colombia para jugadores de todo el mundo.',
    },
    home: {
      eyebrow: 'DYLTEC GAMES · ESTUDIO INDEPENDIENTE',
      h1: 'Mundos intensos. Mecánicas precisas.',
      lead: 'Construimos juegos de acción y aventura con estilo artesanal, rendimiento fluido en Android y PC, y progresión justa centrada en el jugador.',
      ctaGame: 'Explorar Ascension of Gods',
      ctaShop: 'Ir a la Web Shop',
      spotlightEyebrow: 'TÍTULO PRINCIPAL EN DESARROLLO',
      spotlightTitle: 'ASCENSION OF GODS',
      spotlightDesc: 'Un action-RPG roguelike 3D con vista cenital y combate bullet hell. Despierta 10 Dioses míticos en el Gran Salón del Panteón, forja 84 armas, cría mascotas celestiales y desafía la Torre Infinita.',
      statGods: 'Dioses Jugables',
      statWeapons: 'Armas en el Códice',
      statBiomes: 'Biomas y 13 Jefes',
      statFps: 'Nativo Android & PC',
      btnExplore: 'Ver Página del Juego',
      btnWebShop: 'Web Shop Oficial',
      gamesEyebrow: 'CATÁLOGO DEL ESTUDIO',
      gamesHeading: 'Nuestros Juegos',
      gamesSub: 'Administrado en vivo desde DYLTEC Studio CMS: cada nuevo proyecto del estudio se integra automáticamente aquí.',
      newsEyebrow: 'ACTUALIZACIONES EN VIVO',
      newsHeading: 'Noticias y Devlogs',
      newsSub: 'Publicaciones oficiales de desarrollo, parches y anuncios de DYLTEC Games.',
      craftEyebrow: 'FILOSOFÍA DE DISEÑO',
      craftHeading: 'Cómo diseñamos cada juego',
      craft1Title: '60 FPS primero en móvil',
      craft1Body: 'Arte low-poly facetado con contornos nítidos y arquitectura optimizada para correr fluido en teléfonos Android sin sacrificios visuales.',
      craft2Title: 'Monetización transparente',
      craft2Body: 'Anuncios 100% voluntarios, progresión completa jugable gratis, modo offline respetado y Pase Sin Anuncios permanente.',
      craft3Title: 'Cross-Save real en la nube',
      craft3Body: 'Tu partida viaja contigo entre Android, Web y futuras ediciones de Steam y Epic Games mediante guardado seguro en la nube.',
      contactEyebrow: 'CONTACTO Y PRENSA',
      contactHeading: '¿Dudas, soporte o alianzas?',
      contactBody: 'Para soporte de cuentas, reportes de errores, solicitudes de privacidad o prensa, escríbenos directamente.',
    },
    aog: {
      eyebrow: 'DYLTEC GAMES PRESENTA',
      h1: 'ASCENSION OF GODS',
      lead: 'Desciende a reinos míticos fracturados, domina 84 armas celestiales y tecnológicas, despierta a los 10 Dioses del Panteón y conquista el Crisol Fracturado.',
      ctaPlayStore: 'Próximamente en Google Play',
      ctaShop: 'Abrir Web Shop Oficial',
      ctaPrivacy: 'Política de Privacidad',
      metaGenre: 'Action Roguelike 3D · Bullet Hell',
      metaPlatforms: 'Android (Google Play) · Web · Steam & Epic (Próximamente)',
      pantheonEyebrow: 'EL GRAN SALÓN DEL PANTEÓN',
      pantheonHeading: 'Conoce a los 10 Dioses',
      pantheonSub: 'Aurelius inicia gratis; desbloquea los otros 9 cumpliendo hazañas en partida y despertando sus estatuas de piedra con Esencia Divina.',
      featuresEyebrow: 'SISTEMAS DEL JUEGO',
      featuresHeading: 'Profundidad en cada incursión',
      f1Title: 'Lobby 3D Jugable de 3 Islas',
      f1Body: 'Camina por el Gran Salón, evoluciona armas con el Forjador Supremo (cinemática de yunque y rayo), visita el Jardín de Mascotas y practica en la Galería de Tiro.',
      f2Title: '84 Armas y 22 Bendiciones',
      f2Body: 'Desde mazas sísmicas y báculos rúnicos hasta rifles láser, railguns y lanzacohetes con empuje físico radial, además de 4 estados elementales.',
      f3Title: '4 Mascotas Míticas Tácticas',
      f3Body: 'Pirofénix, Aureobúho, Quelonio y Cerberito te acompañan con vida táctica, forma de descanso única y habilidades definitivas del Árbol Sagrado.',
      f4Title: 'Endgame: Tier 4, Torre Infinita y Tormento I–V',
      f4Body: 'Desbloquea el bioma secreto El Crisol Fracturado, escala ciclos infinitos de pisos y activa hasta Tormento V con +250% de Esencia Divina.',
      galleryEyebrow: 'CAPTURAS REALES DEL MOTOR 3D',
      galleryHeading: 'Galería In-Game',
      biomesEyebrow: '10 BIOMAS · 27 RUTAS · 13 JEFES',
      biomesHeading: 'Reinos de la Fractura',
      devlogEyebrow: 'NOTAS DE PARCHE Y DEVLOGS',
      devlogHeading: 'Últimas actualizaciones de Ascension of Gods',
    },
    shop: {
      eyebrow: 'TIENDA WEB OFICIAL · ASCENSION OF GODS',
      h1: 'Bazar Web del Panteón',
      lead: 'Inicia sesión con tu misma cuenta de Ascension of Gods para recargar Esencia Divina, despertar Dioses o adquirir el Pase Sin Anuncios con Wompi (PSE / Nequi), MercadoPago o Stripe.',
      step1Label: '1. Inicia sesión con tu cuenta del juego',
      step1Hint: 'Usa el mismo correo y contraseña que vinculaste dentro de Ascension of Gods (PC o Android). Así tu compra siempre llega a tu cuenta sin errores de ID.',
      tabSignIn: 'Iniciar Sesión',
      tabSignUp: 'Crear Cuenta',
      emailPlaceholder: 'tu-correo@ejemplo.com',
      passPlaceholder: 'Contraseña (mín. 6 caracteres)',
      btnSignIn: 'Entrar a la Tienda',
      btnSignUp: 'Crear Cuenta',
      btnDemoLogin: 'Probar con Cuenta Demo',
      btnRefresh: 'Actualizar',
      btnSignOut: 'Cerrar Sesión',
      step2Label: '2. Elige un producto',
      tabAll: 'Todos',
      tabFeatured: 'Destacados',
      tabEssence: 'Esencia Divina',
      tabGods: 'Dioses',
      howTitle: '¿Cómo funciona la entrega al Buzón?',
      how1: 'Inicias sesión con tu misma cuenta de Ascension of Gods (correo y contraseña).',
      how2: 'Ves tu saldo real de Esencia y qué Dioses o Pases ya posees antes de pagar con Wompi (PSE/Nequi), MercadoPago o Stripe.',
      how3: 'Al confirmarse el pago, el servidor registra el recibo verificado y deposita el artículo en tu Buzón de Supabase.',
      how4: 'Abres Ascension of Gods en Android o PC, entras a Tienda → Buzón & Códigos y lo reclamas con un toque.',
      currencyNote: 'Precios de referencia en USD y COP aproximado. El cobro final se procesa en la pasarela segura seleccionada.',
      checkoutTitle: 'Confirmar Pedido Web Shop',
      payWompi: 'Pagar con Wompi (PSE / Nequi / Colombia)',
      payMp: 'Pagar con MercadoPago (LATAM)',
      payStripe: 'Pagar con Tarjeta (Stripe Global)',
      close: 'Cerrar',
    },
    privacy: {
      eyebrow: 'DOCUMENTO LEGAL · GOOGLE PLAY STORE',
      h1: 'Política de Privacidad — Ascension of Gods',
      updated: 'Última actualización: 15 de diciembre de 2026 · Responsable: DYLTEC Games',
    },
    del: {
      eyebrow: 'CUMPLIMIENTO GOOGLE PLAY · DERECHOS DE DATOS',
      h1: 'Solicitud de Eliminación de Cuenta y Datos',
      lead: 'Si jugaste Ascension of Gods (com.dyltecgames.ascensionofgods) y deseas eliminar tu cuenta vinculada y todos tus datos almacenados en la nube de DYLTEC Games, envía tu solicitud aquí.',
      labelPlayerId: 'ID de Jugador (ej. AOG-7F4K-92Q1)',
      labelEmail: 'Correo electrónico vinculado (o correo de contacto)',
      labelReason: 'Motivo (opcional)',
      submitBtn: 'Enviar Solicitud de Eliminación',
      whatDeletedTitle: 'Qué datos se eliminan (plazo máximo 30 días)',
      whatKeptTitle: 'Qué información legal debemos conservar',
    },
    admin: {
      eyebrow: 'DYLTEC STUDIO COMMAND CENTER',
      h1: 'Panel de Administración',
      lead: 'Publica noticias y parches en vivo, administra juegos, consulta jugadores, envía regalos al Buzón (player_inbox) y crea códigos promocionales con seguridad RLS de Supabase.',
    },
  },

  en: {
    nav: {
      studio: 'Studio',
      games: 'Games',
      aog: 'Ascension of Gods',
      shop: 'Web Shop',
      news: 'News',
      admin: 'Admin',
      support: 'Support',
    },
    footer: {
      desc: 'Independent game studio crafting tactile action games with sharp visual identity and cross-platform experiences for mobile and PC.',
      colStudio: 'Studio',
      colGame: 'Ascension of Gods',
      colLegal: 'Legal & Support',
      home: 'DYLTEC Games Home',
      news: 'News & Devlogs',
      adminPanel: 'Studio Admin Panel',
      overview: 'Game Page',
      webShop: 'Official Web Shop',
      privacy: 'Privacy Policy',
      deleteAccount: 'Delete Account & Data',
      appAds: 'app-ads.txt (AdMob)',
      rights: '© 2026 DYLTEC Games. All rights reserved.',
      madeIn: 'Crafted in Colombia for players worldwide.',
    },
    home: {
      eyebrow: 'DYLTEC GAMES · INDEPENDENT GAME STUDIO',
      h1: 'Focused worlds. Precision gameplay.',
      lead: 'We build stylized action games engineered for smooth 60 FPS performance on Android and PC, backed by fair progression and player-first systems.',
      ctaGame: 'Explore Ascension of Gods',
      ctaShop: 'Open Web Shop',
      spotlightEyebrow: 'FLAGSHIP TITLE IN ACTIVE DEVELOPMENT',
      spotlightTitle: 'ASCENSION OF GODS',
      spotlightDesc: 'A stylized low-poly 3D top-down bullet-hell roguelike. Awaken 10 mythic Gods inside the Grand Hall of the Pantheon, master 84 weapons, raise mythic pets, and climb the Infinite Tower.',
      statGods: 'Playable Gods',
      statWeapons: 'Codex Weapons',
      statBiomes: 'Biomes & 13 Bosses',
      statFps: 'Android & PC Ready',
      btnExplore: 'View Game Page',
      btnWebShop: 'Official Web Shop',
      gamesEyebrow: 'STUDIO CATALOG',
      gamesHeading: 'Our Games',
      gamesSub: 'Managed live through DYLTEC Studio CMS — every upcoming studio release appears here automatically.',
      newsEyebrow: 'LIVE STUDIO FEED',
      newsHeading: 'News & Devlogs',
      newsSub: 'Official development logs, patch notes, and announcements from DYLTEC Games.',
      craftEyebrow: 'DESIGN PILLARS',
      craftHeading: 'How we craft every title',
      craft1Title: '60 FPS Mobile-First Engineering',
      craft1Body: 'Faceted low-poly art with bold ink contours and cached geometry pipelines designed for silky performance on Android devices.',
      craft2Title: 'Fair, Transparent Monetization',
      craft2Body: '100% voluntary rewarded ads, full offline playability, fair progression, and a permanent Remove-Ads Pass that works even offline.',
      craft3Title: 'True Cross-Platform Cloud Save',
      craft3Body: 'Start playing immediately as a Guest or link your email to carry your Gods, Essence, and purchases across Android, Web, Steam, and Epic.',
      contactEyebrow: 'CONTACT & PRESS',
      contactHeading: 'Support, press, or partnerships?',
      contactBody: 'For account assistance, bug reports, privacy inquiries, or press kits, reach our studio directly.',
    },
    aog: {
      eyebrow: 'DYLTEC GAMES PRESENTS',
      h1: 'ASCENSION OF GODS',
      lead: 'Descend into fractured mythic realms, master 84 celestial and tactical firearms, awaken 10 Gods in the Grand Hall, and conquer the Secret Tier 4 Crucible.',
      ctaPlayStore: 'Coming Soon on Google Play',
      ctaShop: 'Open Official Web Shop',
      ctaPrivacy: 'Privacy Policy',
      metaGenre: '3D Action Roguelike · Bullet Hell',
      metaPlatforms: 'Android (Google Play) · Web · Steam & Epic (Coming Soon)',
      pantheonEyebrow: 'GRAND HALL OF THE PANTHEON',
      pantheonHeading: 'Meet the 10 Gods',
      pantheonSub: 'Aurelius starts free — unlock the remaining 9 by completing heroic feats and awakening their stone statues with Divine Essence.',
      featuresEyebrow: 'CORE SYSTEMS',
      featuresHeading: 'Built for endless replayability',
      f1Title: 'Playable 3-Island 3D Lobby',
      f1Body: 'Roam the Grand Hall, evolve weapons with the Supreme Forger (live anvil & lightning strike), visit the Pet Sanctuary, and test loadouts at the Shooting Gallery.',
      f2Title: '84 Weapons & 22 Divine Blessings',
      f2Body: 'Wield seismic mauls, runic staves, laser rifles, railguns, and knockback rocket launchers paired with 4 elemental statuses.',
      f3Title: '4 Tactical Mythic Pets',
      f3Body: 'Pyrophoenix, Aureowl, Chelonio, and Cerberito fight alongside you with tactical HP, unique rest forms, and Sacred Tree ultimate abilities.',
      f4Title: 'Endgame: Tier 4, Infinite Tower & Torment I–V',
      f4Body: 'Unlock the secret Fractured Crucible biome, ascend endless floor cycles, and push Torment V for up to +250% Divine Essence.',
      galleryEyebrow: 'CAPTURED DIRECTLY IN ENGINE',
      galleryHeading: 'In-Game Gallery',
      biomesEyebrow: '10 BIOMES · 27 ROUTES · 13 BOSSES',
      biomesHeading: 'Realms of the Fracture',
      devlogEyebrow: 'PATCH NOTES & DEVLOGS',
      devlogHeading: 'Latest Ascension of Gods Updates',
    },
    shop: {
      eyebrow: 'OFFICIAL WEB SHOP · ASCENSION OF GODS',
      h1: 'Pantheon Web Bazaar',
      lead: 'Sign in with your Ascension of Gods account to top up Divine Essence, awaken Gods, or grab the Remove-Ads Pass using Wompi (PSE / Nequi), MercadoPago, or Stripe.',
      step1Label: '1. Sign in with your game account',
      step1Hint: 'Use the exact same email and password you linked inside Ascension of Gods (PC or Android) so purchases always deliver safely to your account.',
      tabSignIn: 'Sign In',
      tabSignUp: 'Create Account',
      emailPlaceholder: 'you@example.com',
      passPlaceholder: 'Password (min. 6 characters)',
      btnSignIn: 'Sign In to Shop',
      btnSignUp: 'Create Account',
      btnDemoLogin: 'Try Demo Account',
      btnRefresh: 'Refresh',
      btnSignOut: 'Sign Out',
      step2Label: '2. Choose an item',
      tabAll: 'All',
      tabFeatured: 'Featured',
      tabEssence: 'Divine Essence',
      tabGods: 'Gods',
      howTitle: 'How Inbox delivery works',
      how1: 'Sign in with your Ascension of Gods email & password — no manual Player ID typing.',
      how2: 'Review your live Essence balance and already-owned Gods or Passes before checking out with Wompi, MercadoPago, or Stripe.',
      how3: 'Our verified server webhook records the receipt and delivers your reward directly to your Supabase Inbox.',
      how4: 'Open Ascension of Gods on Android or PC, visit Store → Inbox & Codes, and claim with one tap.',
      currencyNote: 'Reference prices shown in USD and approximate COP. Final billing is handled by your selected payment gateway.',
      checkoutTitle: 'Confirm Web Shop Order',
      payWompi: 'Pay with Wompi (PSE / Nequi / Colombia)',
      payMp: 'Pay with MercadoPago (LATAM)',
      payStripe: 'Pay by Card (Stripe Global)',
      close: 'Close',
    },
    privacy: {
      eyebrow: 'LEGAL DOCUMENT · GOOGLE PLAY STORE',
      h1: 'Privacy Policy — Ascension of Gods',
      updated: 'Last updated: December 15, 2026 · Controller: DYLTEC Games',
    },
    del: {
      eyebrow: 'GOOGLE PLAY COMPLIANCE · DATA RIGHTS',
      h1: 'Account & Data Deletion Request',
      lead: 'If you played Ascension of Gods (com.dyltecgames.ascensionofgods) and wish to delete your linked account and cloud save data held by DYLTEC Games, submit your request below.',
      labelPlayerId: 'Player ID (e.g. AOG-7F4K-92Q1)',
      labelEmail: 'Linked email (or contact email)',
      labelReason: 'Reason (optional)',
      submitBtn: 'Submit Deletion Request',
      whatDeletedTitle: 'Data deleted (within 30 days)',
      whatKeptTitle: 'Legal records retained',
    },
    admin: {
      eyebrow: 'DYLTEC STUDIO COMMAND CENTER',
      h1: 'Studio Admin Panel',
      lead: 'Publish live news & patch notes, manage studio games, inspect player saves, send in-game Inbox gifts, and manage promo codes securely via Supabase RLS.',
    },
  },
};

function detectInitialLang() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'es' || saved === 'en') return saved;
  } catch {}
  const nav = (navigator.language || 'es').toLowerCase();
  return nav.startsWith('en') ? 'en' : 'es';
}

let currentLang = detectInitialLang();

export function getLang() {
  return currentLang;
}

export function isEn() {
  return currentLang === 'en';
}

export function setLang(lang) {
  const next = lang === 'en' ? 'en' : 'es';
  currentLang = next;
  try {
    localStorage.setItem(LANG_KEY, next);
  } catch {}
  document.documentElement.lang = next;
  applyTranslations();
  for (const fn of listeners) {
    try {
      fn(next);
    } catch {}
  }
}

export function onLangChange(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function t(key) {
  const parts = key.split('.');
  let node = STRINGS[currentLang];
  for (const p of parts) {
    if (node && p in node) node = node[p];
    else {
      node = null;
      break;
    }
  }
  if (typeof node === 'string') return node;
  let fb = STRINGS.es;
  for (const p of parts) {
    if (fb && p in fb) fb = fb[p];
    else return key;
  }
  return typeof fb === 'string' ? fb : key;
}

export function applyTranslations() {
  document.documentElement.lang = currentLang;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key) el.setAttribute('placeholder', t(key));
  });
  document.querySelectorAll('[data-lang-only]').forEach((el) => {
    const only = el.getAttribute('data-lang-only');
    el.classList.toggle('hidden', only !== currentLang);
  });
  document.querySelectorAll('.lang-switch button[data-set-lang]').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-set-lang') === currentLang);
  });
}
