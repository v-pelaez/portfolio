import type { PortfolioProject } from '../types/portfolio'

// Catálogo ordenado: la posición en el array define el índice visible (01, 02...).
// Los textos TODO: son placeholders; `npm run check:content` falla hasta que se sustituyan.
export const projects: readonly PortfolioProject[] = [
  {
    slug: 'compendium',
    title: 'Compendium',
    crossedIndex: 0,
    year: '2026',
    role: {
      en: 'Developer and main contributor (204 of 264 commits) in a small team: full-stack features, the security hotfix, the CI quality gate, atomic proposal approval and the database migrations.',
      es: 'Desarrollador y principal contribuidor (204 de 264 commits) en un equipo pequeño: funcionalidades full-stack, el hotfix de seguridad, el control de calidad en CI, la aprobación atómica de propuestas y las migraciones de base de datos.',
    },
    deployment: 'PRODUCTION',
    repo: 'PRIVATE',
    category: 'FULL_STACK',
    badges: ['PRODUCTION', 'PRIVATE_REPO'],
    summary: {
      en: 'Web platform for tabletop role-playing campaigns where Dungeon Masters and players build and share a world\'s lore. Entries are made of text and image fragments, and a secrets engine only shows each fragment to the characters or factions that hold the matching knowledge. It has ADMIN, DM and PLAYER roles, a proposal workflow with approval, notifications and version history.',
      es: 'Plataforma web para campañas de rol de mesa donde los directores de juego y los jugadores construyen y comparten el lore de un mundo. Las entradas se componen de fragmentos de texto e imagen, y un motor de secretos muestra cada fragmento solo a los personajes o facciones que poseen el conocimiento asociado. Tiene roles ADMIN, DM y PLAYER, un flujo de propuestas con aprobación, notificaciones e historial de versiones.',
    },
    context: {
      en: 'The problem is controlling who may read each piece of a shared world: a fragment can be public or tied to a `knowledge_id`, and leaking one to the wrong player spoils the campaign. It is a team project (about five authors in the git history) with a private repository, a Forgejo CI and a production deploy on every push to `main`. My recent work hardened it: a security review, personal-data leak tests, a CI gate, atomic approvals and versioned migrations.',
      es: 'El problema es controlar quién puede leer cada pieza de un mundo compartido: un fragmento puede ser público o estar ligado a un `knowledge_id`, y filtrar uno al jugador equivocado destripa la campaña. Es un proyecto de equipo (unos cinco autores en el historial de git) con repositorio privado, CI en Forgejo y despliegue a producción en cada push a `main`. Mi trabajo reciente lo endureció: una revisión de seguridad, tests de fugas de datos personales, un control de calidad en CI, aprobaciones atómicas y migraciones versionadas.',
    },
    decisions: [
      {
        title: {
          en: 'Permission-based access control with CASL',
          es: 'Control de acceso por permisos con CASL',
        },
        description: {
          en: 'Roles own named permissions (`manage_all`, `manage_lore` and so on) and a `CaslAbilityFactory` turns them into abilities per user, so controllers check what a user can do on an entity instead of comparing role names. The alternative was hard-coded role checks scattered across controllers, which is harder to audit once DMs, players and admins need different rights on characters, factions, items and proposals.',
          es: 'Los roles poseen permisos con nombre (`manage_all`, `manage_lore`, etc.) y una `CaslAbilityFactory` los convierte en habilidades por usuario, de modo que los controladores comprueban qué puede hacer un usuario sobre una entidad en vez de comparar nombres de rol. La alternativa eran comprobaciones de rol repartidas por los controladores, más difíciles de auditar cuando DMs, jugadores y administradores necesitan derechos distintos sobre personajes, facciones, objetos y propuestas.',
        },
      },
      {
        title: {
          en: 'Edits go through proposals, approved in one transaction',
          es: 'Las ediciones pasan por propuestas, aprobadas en una transacción',
        },
        description: {
          en: 'Content changes are proposals that a DM approves or rejects. Approval locks the proposal row, re-checks it is still PENDING, and applies the entity, post, knowledge, history snapshot, grants and status in a single database transaction; notifications are sent after commit. The alternative, applying each step separately, could leave half-applied lore if one step failed or two DMs approved at once.',
          es: 'Los cambios de contenido son propuestas que un DM aprueba o rechaza. La aprobación bloquea la fila de la propuesta, comprueba de nuevo que sigue PENDING y aplica entidad, post, conocimientos, instantánea del historial, permisos y estado en una sola transacción de base de datos; las notificaciones se envían tras el commit. La alternativa, aplicar cada paso por separado, podía dejar lore a medias si un paso fallaba o si dos DMs aprobaban a la vez.',
        },
      },
      {
        title: {
          en: 'Schema managed only by TypeORM migrations',
          es: 'Esquema gestionado solo con migraciones de TypeORM',
        },
        description: {
          en: '`synchronize` is hard-coded to false, so the production schema never changes as a side effect of editing an entity. A `0001-Baseline` migration creates the full schema on an empty database and is a no-op on one that already has it, which let the existing production database adopt migrations without a rebuild. Pending migrations run on backend start unless `DB_MIGRATIONS_RUN=false`.',
          es: '`synchronize` está fijado a false, así que el esquema de producción nunca cambia como efecto secundario de editar una entidad. Una migración `0001-Baseline` crea el esquema completo en una base vacía y no hace nada en una que ya lo tiene, lo que permitió a la base de producción existente adoptar migraciones sin reconstruirla. Las migraciones pendientes se aplican al arrancar el backend salvo con `DB_MIGRATIONS_RUN=false`.',
        },
      },
    ],
    challenges: [
      {
        en: 'Security hotfix (CMP-1): public registration was closed (`register` now returns 403), a user can no longer edit another user unless they hold `manage_all`, avatar deletion only works for paths that resolve inside `uploads/`, and uploads are validated by magic bytes with the stored extension chosen from the MIME type and `nosniff` on static files. Demo users are no longer created by default; they need `SEED_DEMO_USERS=true` and a strong password. Each fix has spec tests, and a follow-up (CMP-12) added tests that API responses do not leak personal data.',
        es: 'Hotfix de seguridad (CMP-1): se cerró el registro público (`register` devuelve ahora 403), un usuario ya no puede editar a otro salvo que tenga `manage_all`, el borrado de avatares solo funciona con rutas que resuelven dentro de `uploads/`, y las subidas se validan por bytes mágicos con la extensión guardada elegida según el MIME y `nosniff` en los estáticos. Los usuarios demo ya no se crean por defecto; requieren `SEED_DEMO_USERS=true` y una contraseña fuerte. Cada corrección tiene tests, y un seguimiento (CMP-12) añadió tests de que las respuestas de la API no filtran datos personales.',
      },
      {
        en: 'Concurrent approvals (CMP-25): approving and rejecting proposals were separate writes, so a failure mid-way or a double click could leave inconsistent lore. Approval now runs in one transaction with a pessimistic lock and savepoints around grant inserts (so a swallowed unique violation does not abort Postgres), and rejection is a conditional `UPDATE ... WHERE status = \'PENDING\'`. Tests cover rollback at each step, double approve, double reject, an approve/reject race and no notifications on failure.',
        es: 'Aprobaciones concurrentes (CMP-25): aprobar y rechazar propuestas eran escrituras separadas, así que un fallo a medias o un doble clic podían dejar el lore inconsistente. La aprobación ahora corre en una transacción con bloqueo pesimista y savepoints alrededor de los inserts de permisos (para que una violación de unicidad capturada no aborte Postgres), y el rechazo es un `UPDATE ... WHERE status = \'PENDING\'` condicional. Los tests cubren rollback en cada paso, doble aprobación, doble rechazo, una carrera aprobar/rechazar y ausencia de notificaciones si falla.',
      },
    ],
    stack: ['Vue 3', 'PrimeVue', 'Tailwind CSS', 'NestJS', 'TypeORM', 'PostgreSQL', 'TypeScript', 'Docker', 'Nginx'],
    links: {
      live: 'TODO: https://compendium live URL',
    },
    media: {
      kind: 'video',
      alt: {
        en: 'Compendium demo video showing lore entries, secret knowledge, proposals and version history',
        es: 'Vídeo demo de Compendium con entradas de lore, conocimiento secreto, propuestas e historial de versiones',
      },
    },
  },
  {
    slug: 'gearflow-api',
    title: 'gearflow-api',
    crossedIndex: 1,
    year: '2026',
    role: {
      en: 'Sole developer: designed the domain and database model, implemented the API and its tests, and set up CI and the Docker environment.',
      es: 'Desarrollador único: diseñé el dominio y el modelo de datos, implementé la API y sus tests, y configuré la CI y el entorno Docker.',
    },
    deployment: 'DEMO',
    repo: 'PUBLIC',
    category: 'BACKEND',
    badges: ['OPEN_SOURCE', 'BACKEND_API'],
    summary: {
      en: 'REST API for a B2B equipment-rental business, built with NestJS, PostgreSQL 16 and Prisma. Its core feature is that anti double-booking is enforced by PostgreSQL itself with an EXCLUDE constraint, so the same unit cannot be booked twice for overlapping dates even under concurrent requests. It also covers JWT auth with four roles, a rental order state machine, automatic post-rental maintenance, an audit log and a self-resetting demo mode.',
      es: 'API REST para un negocio B2B de alquiler de equipos, construida con NestJS, PostgreSQL 16 y Prisma. Su característica central es que el anti doble reserva lo garantiza el propio PostgreSQL con una restricción EXCLUDE, de modo que una misma unidad no puede reservarse dos veces en fechas solapadas, ni siquiera con peticiones concurrentes. Incluye también autenticación JWT con cuatro roles, una máquina de estados de pedidos de alquiler, mantenimiento automático tras cada alquiler, registro de auditoría y un modo demo que se reinicia solo.',
    },
    context: {
      en: 'In equipment rental, checking availability in application code before inserting a booking is a race: two concurrent confirmations can both pass the check. I treated it as a correctness problem for the database rather than for the service layer. The project is a portfolio piece, not a client system, and the public demo is not deployed yet (the README placeholders for its URLs are still empty), so there are no production metrics.',
      es: 'En el alquiler de equipos, comprobar la disponibilidad en el código de la aplicación antes de insertar una reserva es una condición de carrera: dos confirmaciones concurrentes pueden pasar ambas la comprobación. Lo traté como un problema de corrección de la base de datos y no de la capa de servicio. El proyecto es una pieza de portfolio, no un sistema de cliente, y la demo pública todavía no está desplegada (los marcadores de sus URLs en el README siguen vacíos), así que no hay métricas de producción.',
    },
    decisions: [
      {
        title: {
          en: 'Overlap protection in the database, not in the service',
          es: 'Protección contra solapes en la base de datos, no en el servicio',
        },
        description: {
          en: 'Each order item stores a half-open date range, and an `EXCLUDE USING gist` constraint (`no_overlapping_active_unit_bookings`, with `btree_gist`) rejects overlaps for the same unit among active items. The API maps the PostgreSQL error 23P01 to a 409. A check-then-insert in the service would leave a race window under concurrency; the cost is that Prisma cannot model the constraint, so it lives in raw SQL in a migration that must never be dropped when regenerating.',
          es: 'Cada línea de pedido guarda un rango de fechas semiabierto, y una restricción `EXCLUDE USING gist` (`no_overlapping_active_unit_bookings`, con `btree_gist`) rechaza solapes de la misma unidad entre líneas activas. La API traduce el error 23P01 de PostgreSQL a un 409. Un comprobar-y-insertar en el servicio dejaría una ventana de carrera bajo concurrencia; el coste es que Prisma no puede modelar la restricción, así que vive en SQL puro dentro de una migración que no debe borrarse al regenerar.',
        },
      },
      {
        title: {
          en: 'Half-open ranges and an explicit order state machine',
          es: 'Rangos semiabiertos y una máquina de estados explícita',
        },
        description: {
          en: 'The blocked range is `[start, end + 1 + maintenanceDays)` with an exclusive upper bound, so back-to-back bookings of one unit do not collide and the model\'s maintenance buffer is reserved with the order. Orders move through DRAFT, CONFIRMED, PREPARING, DISPATCHED and RETURNED (or CANCELLED) via a transition table covered by unit tests, and only confirming activates the unit blocks, which is where the constraint acts; cancelling deactivates them.',
          es: 'El rango bloqueado es `[inicio, fin + 1 + maintenanceDays)` con límite superior exclusivo, de modo que reservas consecutivas de una unidad no chocan y el margen de mantenimiento del modelo se reserva con el pedido. Los pedidos pasan por DRAFT, CONFIRMED, PREPARING, DISPATCHED y RETURNED (o CANCELLED) mediante una tabla de transiciones cubierta por tests unitarios, y solo confirmar activa los bloqueos de unidad, que es donde actúa la restricción; cancelar los desactiva.',
        },
      },
      {
        title: {
          en: 'Per-session refresh tokens and four roles',
          es: 'Refresh tokens por sesión y cuatro roles',
        },
        description: {
          en: 'Every login creates its own refresh token and session; refresh rotates it and rejects reuse, and logout revokes only the current session. Access tokens are stateless JWTs, so after logout they stay valid until they expire (up to 15 minutes), a trade-off documented in the README. Access is split across ADMIN, MANAGER, WAREHOUSE and TECHNICIAN, and login is rate limited.',
          es: 'Cada login crea su propio refresh token y sesión; el refresh lo rota y rechaza su reutilización, y el logout revoca solo la sesión actual. Los access tokens son JWT sin estado, así que tras el logout siguen siendo válidos hasta que caducan (hasta 15 minutos), una limitación documentada en el README. El acceso se reparte entre ADMIN, MANAGER, WAREHOUSE y TECHNICIAN, y el login tiene límite de peticiones.',
        },
      },
    ],
    challenges: [
      {
        en: 'Making concurrent confirmations safe. Confirming an order updates its items inside a transaction, sorted by unit id so concurrent confirms lock rows in the same order and cannot deadlock; the constraint then rejects the loser with a 409. The database rules are tested against a real PostgreSQL 16 (e2e suite, also run in CI): overlap rejected with SQLSTATE 23P01, adjacent ranges accepted, overlap with an inactive row accepted, and start date after end date rejected.',
        es: 'Hacer seguras las confirmaciones concurrentes. Confirmar un pedido actualiza sus líneas dentro de una transacción, ordenadas por id de unidad para que confirmaciones concurrentes bloqueen filas en el mismo orden y no puedan provocar un deadlock; la restricción rechaza después a la perdedora con un 409. Las reglas de la base de datos se prueban contra un PostgreSQL 16 real (suite e2e, que también corre en la CI): solape rechazado con SQLSTATE 23P01, rangos adyacentes aceptados, solape con una fila inactiva aceptado y fecha de inicio posterior a la de fin rechazada.',
      },
      {
        en: 'A known limitation I chose to document instead of hiding: a maintenance log can outlast the buffer reserved when the order was created, and completing it never extends the block. A later CONFIRMED order for the same unit can therefore start while the unit is still in maintenance; it then fails with a 409 at `prepare` and has to be cancelled. The README lists the alternatives (swapping the unit automatically, or a unified `unit_blocks` table under the same EXCLUDE constraint); it is accepted for the MVP.',
        es: 'Una limitación conocida que decidí documentar en lugar de ocultar: un registro de mantenimiento puede durar más que el margen reservado al crear el pedido, y completarlo nunca amplía el bloqueo. Un pedido CONFIRMED posterior de la misma unidad puede empezar mientras la unidad sigue en mantenimiento; entonces falla con un 409 en `prepare` y hay que cancelarlo. El README enumera las alternativas (cambiar la unidad automáticamente, o una tabla unificada `unit_blocks` bajo la misma restricción EXCLUDE); se acepta para el MVP.',
      },
    ],
    stack: ['NestJS', 'TypeScript', 'PostgreSQL', 'Prisma', 'Swagger', 'Jest', 'Supertest', 'Docker', 'GitHub Actions'],
    links: {
      github: 'https://github.com/v-pelaez/gearflow-api',
    },
    media: {
      kind: 'diagram',
      diagram: 'gearflow-state-machine',
      alt: {
        en: 'State machine diagram of gearflow-api and the EXCLUDE USING gist constraint',
        es: 'Diagrama de la máquina de estados de gearflow-api y la restricción EXCLUDE USING gist',
      },
    },
  },
  {
    slug: 'hnospelaez',
    title: 'Hermanos Peláez',
    crossedIndex: 2,
    year: '2026',
    role: {
      en: 'Developer: migrated the site from WordPress to Nuxt 4 and carried out its technical review (SEO, accessibility, privacy, performance and deployment).',
      es: 'Desarrollador: migré el sitio de WordPress a Nuxt 4 y realicé su revisión técnica (SEO, accesibilidad, privacidad, rendimiento y despliegue).',
    },
    deployment: 'PRODUCTION',
    repo: 'PUBLIC',
    category: 'FRONTEND',
    badges: ['PRODUCTION', 'CLIENT'],
    summary: {
      en: 'Corporate website of a local carpentry business in Huelva, migrated from WordPress to a statically generated Nuxt 4 site served from Cloudflare. It has no backend or CMS to maintain, and a technical review afterwards improved accessibility (95 to 100) and best practices (82 to 100) in Lighthouse.',
      es: 'Web corporativa de una carpintería local de Huelva, migrada de WordPress a un sitio Nuxt 4 generado estáticamente y servido desde Cloudflare. No tiene backend ni CMS que mantener, y una revisión técnica posterior mejoró la accesibilidad (95 a 100) y las buenas prácticas (82 a 100) en Lighthouse.',
    },
    context: {
      en: 'The business is a local SME whose site needed a tight delivery schedule, no CMS or backend upkeep, and good performance and technical SEO. I migrated it from WordPress to static generation, then audited the result (code, SEO, accessibility, privacy and deployment) and fixed the findings. The Lighthouse figures below were measured on the branch preview, not yet on production, which will be re-measured after the merge.',
      es: 'El negocio es una pyme local cuya web necesitaba un plazo de entrega ajustado, ningún mantenimiento de CMS ni de backend, y buen rendimiento y SEO técnico. La migré de WordPress a generación estática y después audité el resultado (código, SEO, accesibilidad, privacidad y despliegue) y corregí los hallazgos. Las cifras de Lighthouse de abajo se midieron en el preview de la rama, todavía no en producción, que se volverá a medir tras el merge.',
    },
    decisions: [
      {
        title: {
          en: 'Static generation and a JSON-driven catalog, no backend',
          es: 'Generación estática y catálogo en JSON, sin backend',
        },
        description: {
          en: 'The site is an informational showcase with no login or transactions, so all routes are prerendered with Nuxt and customer inquiries go through WhatsApp and mailto links. The catalog lives in a versioned local JSON file instead of a CMS. The alternatives were keeping WordPress (ongoing CMS upkeep) or SSR (a server for content that rarely changes).',
          es: 'El sitio es un escaparate informativo sin login ni transacciones, así que todas las rutas se prerrenderizan con Nuxt y las consultas de clientes van por WhatsApp y enlaces mailto. El catálogo vive en un JSON local versionado en lugar de un CMS. Las alternativas eran mantener WordPress (mantenimiento continuo del CMS) o SSR (un servidor para contenido que cambia poco).',
        },
      },
      {
        title: {
          en: 'Cloudflare Workers static assets with versioned configuration',
          es: 'Cloudflare Workers con assets estáticos y configuración versionada',
        },
        description: {
          en: 'Production runs on Cloudflare Workers with static assets and Git integration. The review found a parallel GitHub Pages workflow and CNAME left over, and nothing of Cloudflare under version control. I removed them and committed `wrangler.jsonc` and `public/_headers` (CSP, HSTS, immutable cache for hashed assets), so the setup can be reviewed in a pull request.',
          es: 'Producción corre en Cloudflare Workers con assets estáticos e integración Git. La revisión encontró un workflow paralelo de GitHub Pages y un CNAME heredados, y nada de Cloudflare bajo control de versiones. Los eliminé y versioné `wrangler.jsonc` y `public/_headers` (CSP, HSTS, caché inmutable para assets con hash), de modo que la configuración se revisa en una pull request.',
        },
      },
      {
        title: {
          en: 'Privacy-first analytics with Consent Mode v2',
          es: 'Analítica con la privacidad primero y Consent Mode v2',
        },
        description: {
          en: 'Google Consent Mode v2 defaults every signal to denied, and `gtag.js` is only loaded after the visitor accepts. The alternative of loading gtag first and updating consent later would send requests to Google before any choice. Only `analytics_storage` is ever granted, and a footer link reopens the banner to change or revoke the choice.',
          es: 'Google Consent Mode v2 deja todas las señales en denegado por defecto, y `gtag.js` solo se carga después de que el visitante acepte. La alternativa de cargar gtag primero y actualizar el consentimiento después enviaría peticiones a Google antes de cualquier elección. Solo se concede `analytics_storage`, y un enlace en el pie reabre el banner para cambiar o revocar la decisión.',
        },
      },
    ],
    challenges: [
      {
        en: 'Consent did not work: the global banner never called `gtag(\'consent\', \'update\')`, so accepting did nothing until the visitor opened /cookies and reloaded, and a second banner duplicated the logic. I unified both into a single `useCookieConsent` composable with one banner, and verified with network traces that there are zero Google requests before accepting or after rejecting, and that accepting loads `gtag/js`.',
        es: 'El consentimiento no funcionaba: el banner global nunca llamaba a `gtag(\'consent\', \'update\')`, así que aceptar no hacía nada hasta abrir /cookies y recargar, y un segundo banner duplicaba la lógica. Unifiqué ambos en un único composable `useCookieConsent` con un solo banner, y verifiqué con trazas de red que no hay peticiones a Google antes de aceptar ni tras rechazar, y que aceptar carga `gtag/js`.',
      },
      {
        en: 'Build and quality tooling: Cloudflare\'s `npm ci` (npm 10) rejected a lockfile generated with npm 11, so I regenerated it with npm 10. `vue-tsc` crashed with `ERR_PACKAGE_PATH_NOT_EXPORTED` under TypeScript 7, which left typechecking disabled; it now passes. ESLint, Prettier, typecheck and the static generation run in `npm run check` and in the pull request CI.',
        es: 'Herramientas de build y calidad: el `npm ci` de Cloudflare (npm 10) rechazaba un lockfile generado con npm 11, así que lo regeneré con npm 10. `vue-tsc` fallaba con `ERR_PACKAGE_PATH_NOT_EXPORTED` bajo TypeScript 7, lo que dejaba el typecheck sin ejecutarse; ahora pasa. ESLint, Prettier, typecheck y la generación estática se ejecutan en `npm run check` y en el CI de las pull requests.',
      },
      {
        en: 'Security headers: production had no CSP. Nuxt SSG injects inline scripts without nonces, so the CSP keeps `unsafe-inline` and allows only the Google hosts gtag needs. On the preview there were 0 CSP violations before and after accepting cookies, but the preview has no GA ID, so real gtag traffic under the CSP is not tested yet.',
        es: 'Cabeceras de seguridad: producción no tenía CSP. El SSG de Nuxt inyecta scripts inline sin nonces, así que la CSP mantiene `unsafe-inline` y permite solo los hosts de Google que necesita gtag. En el preview hubo 0 violaciones de CSP antes y después de aceptar las cookies, pero el preview no tiene ID de GA, así que el tráfico real de gtag bajo la CSP aún no está probado.',
      },
      {
        en: 'Lighthouse on mobile, production before vs branch preview after (median of 3 runs): performance 67 to 70 (within noise, 69 to 71 across runs), accessibility 95 to 100, best practices 82 to 100, LCP 19.0 s to 12.8 s (simulated and very noisy, still far from 2.5 s; the observed LCP is about 0.9 s). The LCP element is the 26 KB `logo.svg`; I gave it `fetchpriority` and dimensions, but that did not fix the simulated figure. SEO reads 69 only because workers.dev sends `noindex`, and it must be re-measured in production, together with the Cloudflare-managed robots.txt and www redirect, which are still pending on the owner. These numbers come from the preview, not production.',
        es: 'Lighthouse en móvil, producción antes frente a preview de la rama después (mediana de 3 ejecuciones): rendimiento 67 a 70 (dentro del ruido, de 69 a 71 entre ejecuciones), accesibilidad 95 a 100, buenas prácticas 82 a 100, LCP 19,0 s a 12,8 s (simulado y muy variable, aún lejos de 2,5 s; el LCP observado es de unos 0,9 s). El elemento LCP es el `logo.svg` de 26 KB; le añadí `fetchpriority` y dimensiones, pero eso no corrigió la cifra simulada. El SEO marca 69 solo porque workers.dev envía `noindex`, y hay que remedirlo en producción, junto con el robots.txt gestionado por Cloudflare y la redirección www, que siguen pendientes del dueño. Estas cifras son del preview, no de producción.',
      },
    ],
    stack: ['Nuxt 4', 'Vue 3', 'TypeScript', 'Tailwind CSS', 'PrimeVue (unstyled)', 'Cloudflare Workers'],
    links: {
      live: 'https://hermanospelaez.com',
      github: 'https://github.com/v-pelaez/hnospelaez',
    },
    media: {
      kind: 'image',
      image: { src: '/images/projects/hnospelaez.jpg', width: 1600, height: 806 },
      alt: {
        en: 'Desktop screenshot of the Hermanos Peláez website',
        es: 'Captura de escritorio del sitio web de Hermanos Peláez',
      },
    },
  },
  {
    slug: 'rpg-adventures',
    title: 'RPG-Adventures',
    crossedIndex: 3,
    year: '2026',
    role: {
      en: 'Developer: sole author of the app, from the Vue 3 and PrimeVue front end to the i18n, charts and GitHub Pages deployment.',
      es: 'Desarrollador: autor único de la aplicación, desde el front end con Vue 3 y PrimeVue hasta la i18n, los gráficos y el despliegue en GitHub Pages.',
    },
    deployment: 'DEMO',
    repo: 'PUBLIC',
    category: 'FRONTEND',
    badges: ['OPEN_SOURCE', 'SPA'],
    summary: {
      en: 'Single-page app for tabletop RPG communities to browse open campaigns, publish new adventures and register as a player. It is a front-end-only demo: the 150-campaign catalogue comes from static JSON and the forms validate on the client without sending data anywhere.',
      es: 'Aplicación de una sola página para comunidades de rol de mesa donde explorar campañas abiertas, publicar aventuras nuevas e inscribirse como jugador. Es una demo solo de front end: el catálogo de 150 campañas sale de JSON estático y los formularios validan en el cliente sin enviar datos a ningún sitio.',
    },
    context: {
      en: 'Built in January 2026 as a front-end showcase with no backend, so the data layer is two JSON files (`games.json` and `rpgs.json`) fetched at runtime. The goal was to show a realistic catalogue UI (filterable table, forms, charts, bilingual content) that is typed end to end and deploys as plain static files.',
      es: 'Construida en enero de 2026 como muestra de front end sin backend, así que la capa de datos son dos archivos JSON (`games.json` y `rpgs.json`) cargados en tiempo de ejecución. El objetivo era mostrar una interfaz de catálogo realista (tabla filtrable, formularios, gráficos, contenido bilingüe) tipada de extremo a extremo y desplegable como archivos estáticos.',
    },
    decisions: [
      {
        title: {
          en: 'Composables and one shared types file',
          es: 'Composables y un único archivo de tipos',
        },
        description: {
          en: 'Statistics aggregation and language switching live in Vue 3 composables, separate from the components. `Game` and `Rpg` are declared once in `types.ts` and shared by the JSON loading, the table and the charts, and `vue-tsc -b` runs before `vite build`, so a mismatch fails the build.',
          es: 'La agregación de estadísticas y el cambio de idioma viven en composables de Vue 3, separados de los componentes. `Game` y `Rpg` se declaran una sola vez en `types.ts` y los comparten la carga del JSON, la tabla y los gráficos; `vue-tsc -b` se ejecuta antes de `vite build`, así que una incoherencia rompe la compilación.',
        },
      },
      {
        title: {
          en: 'Two validation approaches by form complexity',
          es: 'Dos enfoques de validación según la complejidad del formulario',
        },
        description: {
          en: 'The player form is small, so it validates name, email and message with plain regular expressions on blur and on submit. The publishing form depends on state (online games ask for a platform and invitation link instead of a city and address, and the date must be in the future), so it uses Vuelidate rules with localized messages.',
          es: 'El formulario de jugador es pequeño, así que valida nombre, email y mensaje con expresiones regulares simples al perder el foco y al enviar. El de publicar aventuras depende del estado (las partidas en línea piden plataforma y enlace de invitación en vez de ciudad y dirección, y la fecha debe ser futura), así que usa reglas de Vuelidate con mensajes localizados.',
        },
      },
      {
        title: {
          en: 'Vue I18n with browser detection and no locale routes',
          es: 'Vue I18n con detección del navegador y sin rutas por idioma',
        },
        description: {
          en: 'The locale comes from `localStorage`, then the browser language, with English as fallback, and a header button toggles EN/ES and stores the choice. It is a client-side toggle rather than URL-based locales because the app is a static SPA with two views.',
          es: 'El idioma sale de `localStorage`, luego del idioma del navegador, con inglés como respaldo, y un botón en la cabecera alterna EN/ES y guarda la elección. Es un cambio en el cliente y no rutas por idioma porque la app es una SPA estática con dos vistas.',
        },
      },
    ],
    challenges: [
      {
        en: 'Charts stay readable with many systems: `useGroupOthers` counts campaigns per game system and folds every system under 5% of the total (minimum 1) into a localized "Others" bucket before feeding the Chart.js bar, doughnut and pie charts. The results table uses PrimeVue `DataTable` with expandable rows, keyword filter and sorting over the 150 records.',
        es: 'Gráficos legibles con muchos sistemas: `useGroupOthers` cuenta campañas por sistema de juego y agrupa todo sistema por debajo del 5% del total (mínimo 1) en una categoría "Otros" localizada antes de alimentar los gráficos de barras, anillo y tarta de Chart.js. La tabla de resultados usa `DataTable` de PrimeVue con filas expandibles, filtro por palabra clave y ordenación sobre los 150 registros.',
      },
      {
        en: 'Deploying a Vite SPA to a GitHub Pages subpath took a run of nine commits on 27 January 2026 after the first commit, with messages such as route deploy, fix routes and Vite-deploy. The app is served under `/RPG-Adventures/`, so Vite needs `base` set to that path, and the router and the data `fetch` calls must resolve relative to it. The workflow now installs, builds and publishes the static output on pushes to `main`.',
        es: 'Desplegar una SPA de Vite en una subruta de GitHub Pages llevó una tanda de nueve commits el 27 de enero de 2026 tras el primero, con mensajes como route deploy, fix routes y Vite-deploy. La app se sirve bajo `/RPG-Adventures/`, así que Vite necesita `base` apuntando a esa ruta y el router y los `fetch` de datos deben resolverse relativos a ella. El workflow instala, compila y publica la salida estática en cada push a `main`.',
      },
    ],
    stack: ['Vue 3', 'TypeScript', 'Vite', 'PrimeVue', 'Tailwind CSS', 'Chart.js', 'Vue I18n', 'Vuelidate'],
    links: {
      live: 'https://v-pelaez.github.io/RPG-Adventures/',
      github: 'https://github.com/v-pelaez/RPG-Adventures',
    },
    media: {
      kind: 'image',
      alt: {
        en: 'Desktop screenshot of the RPG-Adventures single-page app',
        es: 'Captura de escritorio de la aplicación RPG-Adventures',
      },
    },
  },
]
