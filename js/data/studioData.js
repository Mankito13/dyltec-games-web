// Default Studio Games Catalog & Seed News/Devlogs
// Automatically merged with live rows published from DYLTEC Studio Admin CMS (Supabase).

export const DEFAULT_STUDIO_GAMES = [
  {
    slug: 'ascension-of-gods',
    title: 'ASCENSION OF GODS',
    tagline_es:
      'Action-RPG roguelike 3D con combate bullet hell, 11 Dioses míticos, 88 armas, 5 mascotas, Temporada I: Eclipse del Olimpo y Torre Infinita.',
    tagline_en:
      'Stylized low-poly 3D bullet-hell action roguelike with 11 mythic Gods, 88 weapons, 5 tactical pets, Season I: Eclipse of Olympus, and Infinite Tower.',
    status: 'beta',
    platforms: ['Android', 'Web', 'Steam (Soon)', 'Epic (Soon)'],
    featured: true,
    sort_order: 1,
  },
];

export const DEFAULT_STUDIO_POSTS = [
  {
    id: 'seed-season-1',
    slug: 'season-1-eclipse-del-olimpo-battle-pass-skins',
    game_slug: 'ascension-of-gods',
    category: 'patch_notes',
    title_es: 'Temporada I: Eclipse del Olimpo — Pase de Batalla, 6 Aspectos 3D y Santuario de Ambrosía',
    title_en: 'Season I: Eclipse of Olympus — Battle Pass, 6 3D Skins & Secret Ambrosia Sanctuary',
    summary_es:
      'Llega la actualización más grande hasta la fecha: Pase del Olimpo de 30 niveles, Fragmentos de Ambrosía (✦), 6 aspectos 3D con forma Base + Ascendida y armas en el Códice, visor 3D interactivo y la cámara oscura secreta de Tier 4.',
    summary_en:
      'Our largest update yet arrives: 30-tier Olympus Battle Pass, Ambrosia Fragments (✦), 6 bespoke 3D skins with Base + Ascended forms & Codex weapon skins, interactive 3D store viewer, and the secret Tier 4 dark temple corridor.',
    body_es:
      'La Temporada I: Eclipse del Olimpo inaugura el Pase de Batalla (30 niveles, 30 ✦ gratis o 250 ✦ recuperables en el Pase del Olimpo + 2 skins exclusivas de Aurelius), 4 aspectos temáticos de tienda para Seleneira, Nyxario, Vulkanox y Petalia, además de la nueva cámara secreta de obsidiana tras completar cualquier Tier 4 en Difícil o Tormento.',
    body_en:
      'Season I: Eclipse of Olympus launches the 30-tier Battle Pass (30 ✦ free or 250 ✦ recoverable on the Olympus Pass + 2 exclusive Aurelius skins), 4 Eclipse store skins for Seleneira, Nyxario, Vulkanox, and Petalia, plus the secret obsidian Ambrosia corridor on Hard/Torment Tier 4 clears.',
    published: true,
    published_at: '2026-12-28T03:00:00Z',
  },
  {
    id: 'seed-1',
    slug: 'ascension-of-gods-android-beta-ready',
    game_slug: 'ascension-of-gods',
    category: 'devlog',
    title_es: 'Ascension of Gods completa su empaquetado Android nativo y nube Supabase',
    title_en: 'Ascension of Gods reaches native Android packaging & Supabase Cloud Save',
    summary_es:
      'El proyecto nativo Android (Capacitor 8) ya corre a 60 FPS en pantalla completa horizontal con controles táctiles adaptativos, mando Bluetooth, AdMob + UMP, Google Play Billing y guardado en la nube.',
    summary_en:
      'Our native Android build (Capacitor 8) now runs at 60 FPS in full-screen landscape with adaptive touch controls, Bluetooth gamepad support, AdMob + UMP, Play Billing, and Supabase cloud save.',
    body_es:
      'Hoy celebramos un hito clave para DYLTEC Games: nuestro primer título insignia, Ascension of Gods, ya cuenta con compilación nativa Android (.apk / .aab), localización completa Español/Inglés, intro oficial de estudio y sincronización automática en la nube.\n\nPróximo paso: pruebas internas en Google Play Console y apertura oficial de la Web Shop.',
    body_en:
      'Today marks a major milestone for DYLTEC Games: our flagship title Ascension of Gods now builds natively for Android (.apk / .aab) with full Spanish/English localization, our minimalist studio intro, and seamless cloud save.\n\nNext up: Google Play Console Internal Testing and opening the official Web Shop.',
    published: true,
    published_at: '2026-12-14T18:00:00Z',
  },
  {
    id: 'seed-2',
    slug: 'dyltec-games-identity-and-portal-launch',
    game_slug: 'studio',
    category: 'news',
    title_es: 'Nace el portal oficial de DYLTEC Games',
    title_en: 'Launching the official DYLTEC Games studio portal',
    summary_es:
      'Estrenamos la casa oficial de DYLTEC Games junto con nuestra identidad visual Deep Void, el portal de Ascension of Gods, la Web Shop por ID de jugador y las políticas transparentes para jugadores.',
    summary_en:
      'Introducing the official home of DYLTEC Games featuring our Deep Void visual identity, the Ascension of Gods portal, our Player-ID Web Shop, and transparent player privacy pages.',
    body_es:
      'Este portal centralizará todos los lanzamientos, devlogs, notas de parche, soporte y herramientas para la comunidad de DYLTEC Games.',
    body_en:
      'This portal brings together all upcoming DYLTEC Games releases, devlogs, patch notes, player support, and community updates in one place.',
    published: true,
    published_at: '2026-12-15T14:00:00Z',
  },
  {
    id: 'seed-3',
    slug: 'pantheon-lobby-pets-and-codex-showcase',
    game_slug: 'ascension-of-gods',
    category: 'patch_notes',
    title_es: 'El Gran Salón del Panteón: 10 Dioses, 4 Mascotas y Códice de 84 Armas',
    title_en: 'Grand Hall of the Pantheon: 10 Gods, 4 Pets & 84-Weapon Codex',
    summary_es:
      'Explora las 3 islas flotantes del Lobby 3D: despierta estatuas de Dioses, forja reliquias Nv.5 con el Forjador Supremo, despierta mascotas en el Jardín y completa el Códice de la Galería de Tiro.',
    summary_en:
      'Explore all 3 floating islands of the playable 3D Lobby: awaken God statues, forge Lv.5 relics with the Supreme Forger, raise mythic pets, and complete the Shooting Gallery Codex.',
    body_es:
      'Aurelius inicia gratis para dominar las bases, mientras que Kronar, Seleneira, Sylvana, Vulkanox, Zephyrion, Aetherion, Hefaestion, Nyxario y Alchemion se desbloquean cumpliendo hazañas y despertando sus estatuas en el Salón.',
    body_en:
      'Aurelius starts free to master the fundamentals, while Kronar, Seleneira, Sylvana, Vulkanox, Zephyrion, Aetherion, Hefaestion, Nyxario, and Alchemion awaken through heroic feats and Divine Essence.',
    published: true,
    published_at: '2026-12-12T16:00:00Z',
  },
];
