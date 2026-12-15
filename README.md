# DYLTEC Games — Sitio Web Oficial, Portal de *Ascension of Gods*, Web Shop y Panel Admin CMS

Portal web oficial unificado de **DYLTEC Games**, diseñado para desplegarse gratis en **GitHub Pages** o **Cloudflare Pages** con soporte bilingüe (**ES / EN**), páginas legales obligatorias de **Google Play Store** y un **Panel de Administración (`/admin/`)** conectado con seguridad real (RLS) a **Supabase**.

## Estructura de páginas

| Ruta | Descripción |
|---|---|
| `/` | **Home de DYLTEC Games**: identidad oficial (*Deep Void* `#0B0E14`, *Cyber Cyan* `#00E5FF`, *Amber Core* `#FF9100`), vitrina destacada de *Ascension of Gods*, catálogo dinámico de juegos, noticias/devlogs en vivo y contacto. |
| `/ascension-of-gods/` | **Landing oficial de *Ascension of Gods***: arte clave 16:9, selector interactivo de los **10 Dioses**, galería con capturas reales del motor 3D, tabla de los **10 Biomas y 13 Jefes** y devlogs del juego. |
| `/ascension-of-gods/shop/` | **Web Shop Oficial**: verificación por ID de Jugador (`AOG-XXXX-XXXX`), catálogo sincronizado con los SKUs del juego (`aog_*`) en USD y COP aproximado, y flujo listo para conectar **Wompi (PSE/Nequi)**, **MercadoPago** y **Stripe**. |
| `/ascension-of-gods/privacy/` | **Política de Privacidad (`ES / EN`)**: lista para pegar en Google Play Console (cubre Supabase, Play Billing/RevenueCat, AdMob + UMP y Play Games). |
| `/ascension-of-gods/delete-account/` | **Eliminación de Cuenta y Datos (`ES / EN`)**: página obligatoria de Google Play Store que registra solicitudes con código de ticket en `public.account_deletion_requests`. |
| `/app-ads.txt` | Archivo raíz obligatorio para verificación de ingresos de **Google AdMob**. |
| `/admin/` | **DYLTEC Studio Command Center**: panel protegido por **Supabase Auth + RLS** para publicar noticias en vivo, gestionar juegos, buscar jugadores, **enviar regalos directo al Buzón del juego (`player_inbox`)**, crear códigos promocionales y atender solicitudes de eliminación. |

---

## 1. Publicar GRATIS en GitHub Pages (2 minutos)

Este repositorio ya incluye el flujo automático [`.github/workflows/deploy-pages.yml`](./.github/workflows/deploy-pages.yml):

1. Entra a tu repositorio en GitHub: **`Mankito13/dyltec-games-web`**.
2. Ve a **Settings → Pages**.
3. En **Build and deployment → Source**, elige **GitHub Actions**.
4. Listo: cada `git push` a `main` publicará tu web en `https://mankito13.github.io/dyltec-games-web/` (y cuando compres `dyltecgames.com`, solo escribes ese dominio en **Custom domain**).

---

## 2. Conectar Supabase + Activar tu Usuario Administrador (5 minutos)

1. Abre tu proyecto de Supabase (`ascension-of-gods`) → **SQL Editor → New Query**.
2. Copia y pega todo el archivo [`supabase/studio_cms_admin.sql`](./supabase/studio_cms_admin.sql) y pulsa **Run**.
3. En Supabase → **Authentication → Users**, crea tu cuenta personal de administrador (o usa el correo que ya vinculaste).
4. Ejecuta esta línea en **SQL Editor** reemplazando con TU correo para darte rol `owner`:
   ```sql
   insert into public.admin_users (user_id, email, role)
   select id, email, 'owner'
   from auth.users
   where email = 'TU-CORREO-ADMIN@EJEMPLO.COM'
   on conflict (user_id) do nothing;
   ```
5. Abre [`config.js`](./config.js) y pega **únicamente** tu `supabaseUrl` y tu `supabasePublishableKey` (`sb_publishable_...`).
   > **Seguridad**: nunca pegues tu `sb_secret_...` en `config.js`. Toda la autorización del panel `/admin/` se valida directamente dentro de PostgreSQL mediante `public.is_dyltec_admin()`.

---

## 3. Probar en tu PC en local

```bash
python3 -m http.server 8090
# Luego abre http://localhost:8090
```
