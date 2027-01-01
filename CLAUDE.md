# Escándalo Ultimate: guía para Claude

Sitio del equipo de Ultimate Frisbee Escándalo (Uruguay): escandaloultimate.com.
HTML, CSS y JavaScript sin frameworks ni dependencias, publicado en GitHub Pages, con base de datos en Supabase.

## Cómo trabajar

- Respondé en español rioplatense, simple y sin jerga técnica: el dueño no es programador.
- Cada cambio va en una **rama nueva** con su **PR** hacia `main`. Commits y PRs en español.
- **Nunca mergees un PR ni apliques migraciones en producción sin que el usuario lo pida explícitamente**
  ("mergea", "aplicá", "publicalo"). Antes de pedir el ok, explicá qué cambia y cómo lo probaste.
- Al mergear a `main`, el workflow **Publicar** publica el sitio solo (tarda ~1 minuto).
- Las migraciones de la base se aplican **después** de mergear, con el workflow **Migraciones**
  (Actions → Migraciones → Run workflow): primero `simular`, y `aplicar` solo con el ok del usuario.

## Privacidad (el repositorio es público)

- **Nunca** pongas datos personales en el código, las migraciones, los commits ni los PRs:
  cédulas, teléfonos, mails, fechas de nacimiento, direcciones, contraseñas.
  Esos datos viven solo en `supabase/privado/`, que está en `.gitignore` y existe únicamente en la PC del dueño.
- Nunca pidas ni muestres claves secretas (Supabase secret/service key, tokens). Si alguien pega una, avisá que hay que rotarla.
- No corras `scripts/usuarios-produccion.js --todos`: cambia la contraseña de todos los jugadores.

## Estructura

- Páginas: `*.html` en la raíz (URLs limpias: `/calendario` → `calendario.html`).
- `css/style.css`: todos los estilos.
- `js/data.js`: datos de respaldo. `js/datos.js` trae los datos de la base y después carga los scripts
  de la página que figuran en su atributo `data-despues`.
- `js/sesion-boot.js` (en el `<head>`) y `js/sesion.js`: sesión de jugadores, menú de cuenta.
- Idiomas: el sitio está escrito en español. `js/idioma.js` lo traduce en el navegador con el diccionario
  `js/idioma-en.js`. **Todo texto visible nuevo en español necesita su traducción en `js/idioma-en.js`.**
  Las páginas internas (caja, asistencia, trackeo, admin) quedan en español.
- `js/fiestas.js`: temática navideña del 8 de diciembre al 10 de enero (`?fiestas=1` para verla fuera de fecha).
  El 1.º de enero suma un festejo que salta una sola vez por dispositivo (`?anionuevo=1` para verlo cuando sea).
- App instalable: `manifest.webmanifest`, `sw.js` (primero la red, sin conexión la última copia), `js/app.js`.
- `supabase/migrations/`: cambios de la base, uno por archivo, con nombre `AAAAMMDDHHMMSS_descripcion.sql`.

## Reglas del código

- Política de seguridad estricta (CSP en cada página): **nada de scripts en línea ni `onclick=` en el HTML**,
  tampoco en ventanas abiertas con `window.open` (los eventos se conectan desde el JS de la página).
- Escapá todo texto que venga de la base antes de meterlo en HTML (`escHtml` / `esc`).
- Comentarios y nombres en español, como el resto del código.
- Fechas y horarios en hora de Uruguay (America/Montevideo, UTC−3 todo el año).
- Base de datos: toda tabla nueva con RLS. Los visitantes sin sesión (`anon`) solo ven columnas públicas.
  Los jugadores con sesión tampoco leen los datos privados de `jugadores` (cédula, contacto, etc.): salen de
  `ficha_plantel()`, solo para admins. Una columna nueva en `jugadores` necesita su `grant select (columna)` para verse.
  Para dar acceso limitado se usan funciones `security definer` (revocar `execute` a `public` y `anon`
  si son solo para jugadores con cuenta). Admin = `public.es_admin()`.
- El deploy agrega `?v=<commit>` a los CSS/JS enlazados en el HTML. Los scripts que carga `datos.js`
  (`data-despues`) no lo llevan y pueden quedar en caché unos minutos.

## Probar antes de abrir el PR

- `node scripts/verificar.js`: obligatorio (también lo corre GitHub en cada PR).
- `node scripts/servir.js`: sirve el sitio en http://localhost:8080 con URLs limpias.
- Base local (opcional, necesita Docker): `npx supabase start` y `npx supabase migration up`.
  En la PC del dueño también hay datos de prueba; en una sesión en la nube la base local empieza vacía.
- Nunca pruebes contra la base de producción.
