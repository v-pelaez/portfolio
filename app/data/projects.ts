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
    links: {},
    // Captura con datos ficticios hasta que exista el vídeo demo (PF-26), que la usará como póster
    media: {
      kind: 'image',
      image: { src: '/images/projects/compendium.jpg', width: 1600, height: 806 },
      alt: {
        en: 'Compendium lore page for a fictional faction, with a secret fragment tagged with its knowledge, as seen by the Dungeon Master',
        es: 'Página de lore de Compendium de una facción ficticia, con un fragmento secreto marcado con su conocimiento, vista por el director de juego',
      },
    },
  },
  {
    slug: 'gearflow-api',
    title: 'gearflow-api',
    crossedIndex: 6,
    year: '2026',
    role: {
      en: 'Sole developer: designed the domain and database model, implemented the API and its tests, and set up CI and the Docker environment.',
      es: 'Desarrollador único: diseñé el dominio y el modelo de datos, implementé la API y sus tests, y configuré la CI y el entorno Docker.',
    },
    deployment: 'SOURCE_ONLY',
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
      screenshot: {
        image: { src: '/images/projects/gearflow-playground.jpg', width: 1600, height: 858 },
        alt: {
          en: 'gearflow-api double-booking playground: five parallel confirmations for the same unit and dates, one confirmed and four rejected with 409',
          es: 'Playground de doble reserva de gearflow-api: cinco confirmaciones en paralelo para la misma unidad y fechas, una confirmada y cuatro rechazadas con 409',
        },
      },
    },
  },
  {
    slug: 'hnospelaez',
    title: 'Hnos. Peláez',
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
    slug: 'oasis-climb-ui',
    title: 'Oasis Climb UI',
    crossedIndex: 0,
    year: '2026',
    role: {
      en: 'Developer: sole author of the refactor, from the TypeScript migration and own Sass design system to the i18n, search, media optimisation, tests and CI.',
      es: 'Desarrollador: autor único del refactor, desde la migración a TypeScript y el sistema de diseño propio en Sass hasta la i18n, la búsqueda, la optimización de medios, los tests y la CI.',
    },
    deployment: 'DEMO',
    repo: 'PUBLIC',
    category: 'FRONTEND',
    badges: ['OPEN_SOURCE', 'SPA'],
    summary: {
      en: 'Refactor of a climbing-community landing page from a Bootstrap prototype to a typed, tested, bilingual Vue 3 SPA: CSS from 70 kB to 6 kB gzipped, media from 55 MB to 14 MB and Lighthouse accessibility from 81 to 100.',
      es: 'Refactor de una landing de comunidad de escalada de un prototipo con Bootstrap a una SPA Vue 3 tipada, con tests y bilingüe: CSS de 70 kB a 6 kB en gzip, medios de 55 MB a 14 MB y accesibilidad en Lighthouse de 81 a 100.',
    },
    context: {
      en: 'A fictional brand site built as a frontend showcase. The original looked finished but was not maintainable: Bootstrap loaded twice, no TypeScript in its components, the brand yellow hard-coded in more than 10 places, icons that were never installed, 13 lint errors, no tests or CI, 55 MB of media and a carousel on timers. The goal was to keep the look and leave code a team could maintain, measuring the untouched commit first so the before and after are comparable.',
      es: 'Web de una marca ficticia hecha como escaparate de frontend. La original parecía terminada pero no se podía mantener: Bootstrap cargado dos veces, sin TypeScript en los componentes, el amarillo de marca escrito a mano en más de 10 sitios, iconos que nunca se instalaron, 13 errores de lint, sin tests ni CI, 55 MB de medios y un carrusel con temporizadores. El objetivo era mantener el aspecto y dejar un código que un equipo pueda mantener, midiendo antes el commit original para que el antes y el después sean comparables.',
    },
    decisions: [
      {
        title: {
          en: 'Sass tokens and Reka UI instead of a CSS framework',
          es: 'Tokens Sass y Reka UI en lugar de un framework CSS',
        },
        description: {
          en: 'Every brand value lives in one `tokens.scss` as `--oc-*` custom properties (a test enforces that the yellow is written only there) and components use scoped styles. Dialogs, popovers, tooltips, tabs and the search combobox come from unstyled, accessible Reka UI primitives, because focus trapping and keyboard handling is where hand-written widgets break. Tailwind v4 was discarded: with a small design and a fixed style guide it would move the design values into the markup. The cost is more JavaScript (79 kB to 116 kB gzipped).',
          es: 'Todos los valores de marca viven en un único `tokens.scss` como propiedades `--oc-*` (un test exige que el amarillo solo se escriba ahí) y los componentes usan estilos con scope. Diálogos, popovers, tooltips, pestañas y el combobox del buscador salen de primitivas de Reka UI accesibles y sin estilos, porque atrapar el foco y el teclado es donde fallan los widgets hechos a mano. Se descartó Tailwind v4: con un diseño pequeño y una guía de estilos fija llevaría los valores de diseño al marcado. El coste es más JavaScript (de 79 kB a 116 kB en gzip).',
        },
      },
      {
        title: {
          en: 'Language detection with a button, and a client-side search index',
          es: 'Detección de idioma con botón e índice de búsqueda en cliente',
        },
        description: {
          en: 'vue-i18n picks the saved or browser language (Spanish or English, else English), the button names the other language in that language, and dates, countries and numbers are formatted with `Intl`; a test checks both locale files have the same keys. URL-based locales were discarded for a single-page demo. Search is a pure in-memory index over news, rankings and sections, accent and case insensitive, with no service or extra dependency.',
          es: 'vue-i18n elige el idioma guardado o el del navegador (español o inglés, si no inglés), el botón nombra el otro idioma en ese idioma y las fechas, países y números se formatean con `Intl`; un test comprueba que los dos ficheros de idioma tienen las mismas claves. Se descartó el idioma en la URL para una demo de una sola página. La búsqueda es un índice puro en memoria sobre noticias, rankings y secciones, sin distinguir tildes ni mayúsculas, sin servicio ni dependencias extra.',
        },
      },
      {
        title: {
          en: 'Event-driven hero carousel and optimised media',
          es: 'Carrusel de portada por eventos y medios optimizados',
        },
        description: {
          en: 'Each hero video advances on its own `ended` event instead of a 6 s timer that cut videos mid-play, progress comes from the video\'s own time, there is a pause button and only the active and next videos load. Videos were re-encoded to two-pass VP9 and images to WebP with reproducible scripts, cutting media from 55.4 MB to 13.9 MB.',
          es: 'Cada vídeo de la portada avanza con su propio evento `ended` en lugar de un temporizador de 6 s que los cortaba a medias, el progreso sale del tiempo del propio vídeo, hay botón de pausa y solo se cargan el vídeo activo y el siguiente. Los vídeos se recodificaron a VP9 en dos pasadas y las imágenes a WebP con scripts reproducibles, con lo que los medios pasan de 55,4 MB a 13,9 MB.',
        },
      },
    ],
    challenges: [
      {
        en: 'Removing Bootstrap without changing the look: the layout was rebuilt section by section on own styles, then Bootstrap and CoreUI were removed with a test that fails if their packages or classes come back. The suite grew from 0 to 117 Vitest tests, and a GitHub Actions workflow runs lint (no warnings allowed), type-check, tests and build on every pull request.',
        es: 'Quitar Bootstrap sin cambiar el aspecto: la maquetación se rehízo sección a sección con estilos propios y después se eliminaron Bootstrap y CoreUI con un test que falla si vuelven sus paquetes o sus clases. La suite pasó de 0 a 117 tests de Vitest, y un workflow de GitHub Actions ejecuta lint (sin warnings), tipos, tests y build en cada pull request.',
      },
      {
        en: 'Chaining videos by `ended` replayed a finished video while it was fading out, because the fading element kept `data-active`; videos are now looked up by slide index. Chrome and Edge on Windows do not draw emoji flags either, so ranking countries use inline SVG flags and `Intl.DisplayNames`.',
        es: 'Encadenar los vídeos por `ended` repetía un vídeo terminado mientras se desvanecía, porque el elemento conservaba `data-active`; ahora se buscan por índice de diapositiva. Además, Chrome y Edge en Windows no dibujan las banderas emoji, así que los países del ranking usan banderas SVG en línea e `Intl.DisplayNames`.',
      },
      {
        en: 'What did not improve: Lighthouse mobile Performance went from 92 to 86 (LCP 2.8 s to 3.5 s) because of the added JavaScript, even though the page now transfers 4.9 MB instead of 14.9 MB, while accessibility went from 81 to 100 and SEO from 82 to 100. I accepted it for accessibility, i18n and search; lazy-loading the combobox and the second locale is the next step.',
        es: 'Lo que no mejoró: el Performance de Lighthouse en móvil bajó de 92 a 86 (LCP de 2,8 s a 3,5 s) por el JavaScript añadido, aunque la página transfiere ahora 4,9 MB en lugar de 14,9 MB, mientras la accesibilidad pasó de 81 a 100 y el SEO de 82 a 100. Lo acepté a cambio de accesibilidad, i18n y búsqueda; cargar de forma diferida el combobox y el segundo idioma es el siguiente paso.',
      },
    ],
    stack: ['Vue 3', 'TypeScript', 'Vite', 'Vue Router', 'vue-i18n', 'Reka UI', 'Sass', 'Vitest', 'GitHub Actions'],
    links: {
      live: 'https://v-pelaez.github.io/oasis-climb-ui/',
      github: 'https://github.com/v-pelaez/oasis-climb-ui',
    },
    media: {
      kind: 'image',
      image: { src: '/images/projects/oasis-climb-ui.jpg', width: 1600, height: 806 },
      alt: {
        en: 'Desktop screenshot of the Oasis Climb UI home page with its video hero',
        es: 'Captura de escritorio de la portada de Oasis Climb UI con su carrusel de vídeo',
      },
    },
  },
]
