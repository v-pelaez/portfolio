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
      en: 'I designed and built the core and its features as my final degree project, and today I maintain it with a team of 3 who challenge ideas and review every change. After the MVP, I hardened its security with AI-assisted implementation.',
      es: 'Diseñé y programé el núcleo y sus funcionalidades como TFG, y hoy lo mantengo con un equipo de 3 personas que contrasta y revisa cada cambio. Tras el MVP, endurecí su seguridad con implementación asistida por IA.',
    },
    deployment: 'PRODUCTION',
    repo: 'PRIVATE',
    category: 'FULL_STACK',
    badges: ['PRODUCTION', 'PRIVATE_REPO'],
    summary: {
      en: 'Private wiki for tabletop role-playing campaigns, used by about 12 people in two groups that share one world. Each player reads only what their character knows, and the lore no longer depends on the Dungeon Master\'s memory.',
      es: 'Wiki privada para campañas de rol que usan unas 12 personas en dos grupos que comparten un mismo mundo. Cada jugador solo lee lo que su personaje sabe, y el lore deja de depender de la memoria del máster.',
    },
    context: {
      en: 'It started as my final degree project (graded 9.9/10) and now runs in production, deployed and operated on a server of my own. Before it, all the lore depended on what the Dungeon Master said, proposals travelled through Discord and could not be shared because they held secrets, and each player used a different tool. Now players look up the lore, check it during the game and record discoveries and backstories; even improvised details, such as a type of flower and its traits, are kept.',
      es: 'Empezó como mi TFG (calificado con 9,9/10) y hoy está en producción, desplegado y operado en un servidor propio. Antes, todo el lore dependía de lo que contaba el máster, las propuestas iban por Discord y no se podían compartir por contener secretos, y cada jugador usaba una herramienta distinta. Ahora los jugadores consultan el lore, lo comprueban en partida y registran descubrimientos y trasfondos; hasta lo improvisado, como un tipo de flor y sus características, se conserva.',
    },
    decisions: [
      {
        title: {
          en: 'The secret lives in the fragment, not the page',
          es: 'El secreto vive en el fragmento, no en la página',
        },
        description: {
          en: 'Each player sees only what their character knows, with no duplicated entries for the Dungeon Master and the players. Every text or image fragment carries a `knowledge_id`. I discarded per-page permissions because they force duplicating entries, even more with two groups or a player in two campaigns.',
          es: 'Cada jugador ve solo lo que su personaje conoce, sin duplicar entradas para el máster y los jugadores. Cada fragmento de texto o imagen lleva un `knowledge_id`. Descarté el permiso por página porque obliga a duplicar entradas, más aún con dos grupos o un jugador en dos campañas.',
        },
      },
      {
        title: {
          en: 'Blind rebase of proposals',
          es: 'Rebase a ciegas de propuestas',
        },
        description: {
          en: 'A player can propose changes to an entry they cannot fully see without erasing what is hidden. The rebase (`backend/src/proposal/rebase/rebase.ts`) compares fragment by fragment with the base; hidden ones travel as `{ id, hidden: true }` without content, and each conflict (`edit-edit`, `delete-edit`, `edit-delete`) has explicit options. Overwriting the entry or blocking editing was discarded.',
          es: 'Un jugador puede proponer cambios en una entrada que no ve entera sin borrar lo oculto. El rebase (`backend/src/proposal/rebase/rebase.ts`) compara fragmento a fragmento con la base; lo oculto viaja como `{ id, hidden: true }` sin contenido y cada conflicto (`edit-edit`, `delete-edit`, `edit-delete`) tiene opciones explícitas. Se descartó sobrescribir la entrada o impedir editar.',
        },
      },
      {
        title: {
          en: 'Faction access is copied to the character',
          es: 'El acceso por facción se copia al personaje',
        },
        description: {
          en: 'A character keeps what it knew after leaving a faction. On joining it receives the existing secrets (`faction.service.ts`), and assigning a secret to a faction copies it to its members (`assignToFaction` in `knowledge.service.ts`). I discarded computing it on every read from current membership, because leaving would also erase the past.',
          es: 'Un personaje conserva lo que sabía al salir de una facción. Al entrar recibe sus secretos existentes (`faction.service.ts`), y al asignar un secreto a una facción se copia a sus miembros (`assignToFaction` en `knowledge.service.ts`). Descarté calcularlo en cada lectura según la pertenencia actual, porque salir borraría también el pasado.',
        },
      },
    ],
    challenges: [
      {
        en: 'After the MVP I hardened it. Approving a proposal became atomic, so a failure midway or a double click cannot leave half-applied lore (CMP-25), and a security hotfix closed public registration and limited who can edit other users (CMP-1).',
        es: 'Tras el MVP lo endurecí. La aprobación de una propuesta pasó a ser atómica, así que un fallo a medias o un doble clic no dejan el lore a medio aplicar (CMP-25), y un hotfix de seguridad cerró el registro público y limitó quién puede editar a otros usuarios (CMP-1).',
      },
    ],
    limitations: [
      {
        en: 'One world per installation, a deliberate scope: several worlds would need separate users, content, Dungeon Masters and settings (multi-tenancy), a large extension I did not need. For different settings, two installations isolate better.',
        es: 'Un solo mundo por instalación, un alcance acotado a propósito: varios mundos exigirían separar usuarios, contenido, másteres y ambientación (multi-tenancy), una ampliación grande que no necesitaba. Para ambientaciones distintas, dos instalaciones aíslan mejor.',
      },
    ],
    stack: ['Vue 3', 'PrimeVue', 'Tailwind CSS', 'NestJS', 'TypeORM', 'PostgreSQL', 'TypeScript', 'Docker', 'Nginx'],
    links: {},
    // Captura con datos ficticios hasta que exista el vídeo demo (PF-26), que la usará como póster
    media: {
      kind: 'image',
      image: {
        src: '/images/projects/compendium.jpg',
        width: 1600,
        height: 806,
        dark: { src: '/images/projects/compendium-dark.jpg', width: 1600, height: 806 },
      },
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
      en: 'Sole developer. I planned and audited every epic, reviewed with a second model and took the result to a senior developer, whose 13 improvements I implemented. AI-assisted implementation.',
      es: 'Desarrollador único. Planifiqué y audité cada épica, revisé con un segundo modelo y llevé el resultado a un desarrollador senior, cuyas 13 mejoras implementé. Implementación asistida por IA.',
    },
    deployment: 'SOURCE_ONLY',
    repo: 'PUBLIC',
    category: 'BACKEND',
    badges: ['OPEN_SOURCE', 'BACKEND_API'],
    summary: {
      en: 'A rental API where the same camera can never be booked twice for overlapping dates, even with simultaneous requests: PostgreSQL itself rejects the overlap with an `EXCLUDE USING gist` constraint. Aimed at small businesses, though none uses it yet.',
      es: 'API de alquiler donde una misma cámara nunca se reserva dos veces en fechas solapadas, ni con peticiones simultáneas: PostgreSQL rechaza el solape con una restricción `EXCLUDE USING gist`. Pensada para pymes, aunque ninguna la usa todavía.',
    },
    context: {
      en: 'In my bootcamp the individual project had to be corporate and have real use, so I built a warehouse, inventory and order system in Appian. Appian requires its own environment, so I could not show it openly: gearflow-api is its logistics core rewritten in NestJS and TypeScript, and my only public backend evidence. It aims at small businesses that need to set up logistics quickly (an intention, not a result). I chose rental over sale because it adds the challenge of time: dates, returns and maintenance. It is not deployed, to avoid paying for infrastructure without an audience; it runs locally with Docker and has a `/demo` playground. There are no production metrics.',
      es: 'En el bootcamp el proyecto individual debía ser corporativo y tener uso real, así que hice en Appian un sistema de almacenes, inventario y pedidos. Appian requiere su propio entorno, así que no podía enseñarlo en abierto: gearflow-api es su núcleo logístico reescrito en NestJS y TypeScript, y mi única prueba pública de backend. Apunta a pymes que necesitan montar logística rápido (una intención, no un resultado). Elegí el alquiler frente a la venta porque añade el reto del tiempo: fechas, devolución y mantenimiento. No está desplegada, para no pagar infraestructura sin público; se levanta en local con Docker y tiene un playground en `/demo`. No hay métricas de producción.',
    },
    decisions: [
      {
        title: {
          en: 'Only the logistics core',
          es: 'Solo el núcleo logístico',
        },
        description: {
          en: 'I built only the logistics core of the Appian system and discarded the full app (customer risk, invoices, Excel import, picking, operator interfaces). With limited time and no audience or business goal, the aim was to show judgement and command of the stack.',
          es: 'Construí solo el núcleo logístico del sistema de Appian y descarté la app completa (riesgo de clientes, facturas, importación desde Excel, picking, interfaces de operarios). Con tiempo acotado y sin público ni objetivo de negocio, el objetivo era demostrar criterio y dominio del stack.',
        },
      },
      {
        title: {
          en: 'Block only real dates and let the database enforce it',
          es: 'Bloquear solo las fechas reales y que lo garantice la base de datos',
        },
        description: {
          en: 'A camera rented from the 1st to the 5th is still available on the 10th: only the real dates (plus maintenance days) are blocked, and the database prevents booking it twice. I chose an `EXCLUDE USING gist` constraint (error 23P01 becomes a 409) over a "reserved" state on the unit, which would block free future dates. ADR `docs/adr/0001-half-open-date-ranges-and-exclude-constraint.md`.',
          es: 'Una cámara alquilada del 1 al 5 sigue disponible el día 10: solo se bloquean las fechas reales y es la base de datos la que impide reservarla dos veces. Elegí `EXCLUDE USING gist` (23P01 pasa a 409) frente a un estado «reservado» en la unidad, que la bloquearía en fechas futuras libres. ADR `docs/adr/0001-half-open-date-ranges-and-exclude-constraint.md`.',
        },
      },
      {
        title: {
          en: 'Booking by model and quantity',
          es: 'Reserva por modelo y cantidad',
        },
        description: {
          en: 'The customer books a model and a quantity, not a specific unit. I discarded letting them pick the unit: the customer cares about the model, the company about the serial number, so the business can swap or reassign units on confirmation without touching the customer\'s order. ADR `docs/adr/0027-booking-by-model-and-web-channel.md`.',
          es: 'El cliente reserva un modelo y una cantidad, no una unidad concreta. Descarté que elija la unidad: al cliente le importa el modelo y a la empresa el número de serie, así que el negocio puede cambiar o reasignar unidades al confirmar sin tocar el pedido del cliente. ADR `docs/adr/0027-booking-by-model-and-web-channel.md`.',
        },
      },
    ],
    challenges: [
      {
        en: 'Proving it holds under concurrency. An e2e test against a real PostgreSQL fires 10 overlapping confirmations for the same unit: exactly 1 wins, the other 9 get a 409 and there is never a 500 (`test/rentals.e2e-spec.ts:319`). The `/demo` playground does the same with 5 parallel confirmations: 1 confirmed, 4 with 409 (`test/demo.e2e-spec.ts`).',
        es: 'Demostrar que aguanta la concurrencia. Un test e2e contra un PostgreSQL real lanza 10 confirmaciones que se solapan sobre la misma unidad: gana exactamente 1, las otras 9 reciben un 409 y nunca hay un 500 (`test/rentals.e2e-spec.ts:319`). El playground `/demo` hace lo mismo con 5 confirmaciones en paralelo: 1 confirmada y 4 con 409 (`test/demo.e2e-spec.ts`).',
      },
      {
        en: 'Making the decisions checkable. A senior colleague specialised in the stack reviewed it and found it broadly fine; their 13 improvements are merged into `main`. The 36 decisions are documented as ADRs in `docs/adr/`. I made the decisions, challenging the AI; it implemented the code.',
        es: 'Hacer las decisiones comprobables. Un compañero senior especialista en el stack lo revisó y lo dio por bueno a grandes rasgos; sus 13 mejoras están mergeadas en `main`. Las 36 decisiones están documentadas como ADR en `docs/adr/`. Las decisiones las tomé yo, contrastando a la IA; el código lo implementó ella.',
      },
      {
        en: 'Putting the no-overlap rule under pressure. A web channel lets in-store and online rentals hit the same inventory at once, and the API docs use Scalar instead of Swagger UI because it is easier for reviewers (ADR `0017`).',
        es: 'Poner a prueba el requisito de no solapes. Un canal web permite alquileres en tienda y online a la vez sobre el mismo inventario, y la documentación de la API usa Scalar en lugar de Swagger UI por ser más cómoda para quien la revisa (ADR `0017`).',
      },
    ],
    limitations: [
      {
        en: 'The customer side is thin because this is a demo: the web channel uses one shared API key instead of one per customer.',
        es: 'La parte de cliente está poco desarrollada por ser una demo: el canal web usa una API key compartida en lugar de una clave por cliente.',
      },
      {
        en: 'Access tokens are stateless, so after logout they stay valid for up to 15 minutes.',
        es: 'Los access tokens no guardan estado, así que tras el logout siguen siendo válidos hasta 15 minutos.',
      },
      {
        en: 'The rate limit lives in memory: it is per instance and resets on restart.',
        es: 'El rate limit vive en memoria: es por instancia y se reinicia al reiniciar.',
      },
    ],
    stack: ['NestJS', 'TypeScript', 'PostgreSQL', 'Prisma', 'Scalar', 'Vitest', 'Supertest', 'Docker', 'GitHub Actions'],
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
      en: 'Brand, workshop photography and the site from scratch in Nuxt. Afterwards, a technical review of SEO, accessibility, privacy and performance, with AI-assisted implementation.',
      es: 'Marca, fotografía del taller y web desde cero en Nuxt. Después, una revisión técnica de SEO, accesibilidad, privacidad y rendimiento, con implementación asistida por IA.',
    },
    deployment: 'PRODUCTION',
    repo: 'PUBLIC',
    category: 'FRONTEND',
    badges: ['PRODUCTION', 'CLIENT'],
    summary: {
      en: 'Hermanos Peláez, a carpentry workshop in Huelva, avoided a 47 €/month WordPress maintenance fee: its new static site has no server or CMS to maintain, costs only the domain and scores 100 in SEO and accessibility.',
      es: 'Hermanos Peláez, una carpintería de Huelva, se ahorró los 47 €/mes de mantenimiento de WordPress: su nueva web estática no tiene servidor ni CMS que mantener, solo cuesta el dominio y obtiene 100 en SEO y accesibilidad.',
    },
    context: {
      en: 'My father\'s carpentry workshop, now run by my brothers, had a WordPress site. Pages took seconds to change (an observation: that site was never measured), it ranked poorly in search, and maintaining it would cost 47 € a month. Most customers are in Spain and get in touch after seeing past work, so the site only has to show that work and connect them by WhatsApp or email. I designed the brand, took the photos and rebuilt it as a static site. I also had to learn SEO for this project.',
      es: 'La carpintería de mi padre, que ahora llevan mis hermanos, tenía una web en WordPress. Las páginas tardaban segundos en cambiar (una observación: esa web nunca se midió), se posicionaba mal en los buscadores y mantenerla costaría 47 € al mes. La mayoría de los clientes están en España y contactan tras ver trabajos anteriores, así que la web solo tiene que enseñarlos y ponerlos en contacto por WhatsApp o correo. Diseñé la marca, hice las fotos y la reconstruí como una web estática. Además tuve que aprender SEO para este proyecto.',
    },
    decisions: [
      {
        title: {
          en: 'A static site instead of keeping WordPress',
          es: 'Una web estática en lugar de seguir con WordPress',
        },
        description: {
          en: 'The site went from a 47 €/month maintenance offer to 0 €, paying only for the domain. Every route is prerendered with Nuxt and the catalog is a versioned JSON file, so there is no CMS to update. WhatsApp (`wa.me`) and `mailto:` links replace a contact form, which would have needed a backend and spam handling.',
          es: 'La web pasó de una oferta de mantenimiento de 47 €/mes a 0 €, pagando solo el dominio. Todas las rutas se prerrenderizan con Nuxt y el catálogo es un JSON versionado, así que no hay CMS que actualizar. Los enlaces de WhatsApp (`wa.me`) y `mailto:` sustituyen a un formulario, que habría necesitado backend y filtrar spam.',
        },
      },
      {
        title: {
          en: 'Nuxt and Vue instead of hand-written HTML',
          es: 'Nuxt y Vue en lugar de HTML escrito a mano',
        },
        description: {
          en: 'I built it quickly with the framework I already knew: header, footer and catalog cards are components written once, filled from JSON, and static generation still sends visitors ready-made HTML. Plain HTML and CSS would have shipped less JavaScript but been slower to build and maintain; that JavaScript is part of why performance stays around 74.',
          es: 'La hice rápido con el framework que ya dominaba: cabecera, pie y tarjetas del catálogo son componentes reutilizables que se rellenan desde JSON, y la generación estática sigue enviando HTML ya hecho. HTML y CSS a mano habrían enviado menos JavaScript, pero eran más lentos de hacer y mantener; ese JavaScript explica en parte que el rendimiento ronde el 74.',
        },
      },
      {
        title: {
          en: 'Free hosting on Cloudflare, ready to move to a VPS',
          es: 'Alojamiento gratis en Cloudflare, lista para pasar a un VPS',
        },
        description: {
          en: 'Hosting on Cloudflare Workers is free, and leaving it means copying one folder. The review found leftover GitHub Pages files and no Cloudflare setup in the repo; I removed them and committed `wrangler.jsonc` and `public/_headers` (CSP, HSTS, caching), so the hosting setup is reviewed in pull requests and can be rewritten for nginx or Caddy.',
          es: 'El alojamiento en Cloudflare Workers es gratuito, y salir de él es copiar una carpeta. La revisión encontró restos de GitHub Pages y nada de Cloudflare en el repo; los eliminé y versioné `wrangler.jsonc` y `public/_headers` (CSP, HSTS, caché), así que la configuración se revisa en pull requests y se puede reescribir para nginx o Caddy.',
        },
      },
    ],
    challenges: [
      {
        en: 'Visitors\' cookie choice did nothing: the banner never called `gtag(\'consent\', \'update\')`, and a second banner duplicated the logic. I merged both into one `useCookieConsent` composable. With Google Consent Mode v2 every signal starts denied and `gtag.js` only loads after the visitor accepts; network traces show zero Google requests before accepting or after rejecting, and a footer link reopens the banner.',
        es: 'La elección de cookies del visitante no hacía nada: el banner nunca llamaba a `gtag(\'consent\', \'update\')` y un segundo banner duplicaba la lógica. Unifiqué ambos en un único composable `useCookieConsent`. Con Google Consent Mode v2 todas las señales empiezan denegadas y `gtag.js` solo se carga si el visitante acepta; las trazas de red muestran cero peticiones a Google antes de aceptar o tras rechazar, y un enlace en el pie reabre el banner.',
      },
      {
        en: 'The technical review of the published preview raised accessibility from 95 to 100 and best practices from 82 to 100. In production (Lighthouse 13.6, Edge, mobile, median of 3) SEO is 100, accessibility 100 and the main content appears in about 0.7 s. Best practices reads 81 there because of a bot-detection script that Cloudflare injects; performance is 74.',
        es: 'La revisión técnica de la preview publicada subió la accesibilidad de 95 a 100 y las buenas prácticas de 82 a 100. En producción (Lighthouse 13.6, Edge, móvil, mediana de 3) SEO es 100, accesibilidad 100 y el contenido principal aparece en unos 0,7 s. Las buenas prácticas marcan allí 81 por un script antibots que inyecta Cloudflare; el rendimiento es 74.',
      },
      {
        en: 'Build and quality tooling: Cloudflare\'s `npm ci` (npm 10) rejected a lockfile generated with npm 11, so I regenerated it with npm 10. `vue-tsc` crashed with `ERR_PACKAGE_PATH_NOT_EXPORTED` under TypeScript 7, which left typechecking disabled; it now passes. ESLint, Prettier, typecheck and the static generation run in `npm run check` and in the pull request CI.',
        es: 'Herramientas de build y calidad: el `npm ci` de Cloudflare (npm 10) rechazaba un lockfile generado con npm 11, así que lo regeneré con npm 10. `vue-tsc` fallaba con `ERR_PACKAGE_PATH_NOT_EXPORTED` bajo TypeScript 7, lo que dejaba el typecheck sin ejecutarse; ahora pasa. ESLint, Prettier, typecheck y la generación estática se ejecutan en `npm run check` y en el CI de las pull requests.',
      },
    ],
    limitations: [
      {
        en: 'The site has gone down in Spain during football matches: LaLiga blocks Cloudflare IP addresses that it shares with other sites. The plan is its own VPS at about 5 € a month, far below the 47 € of WordPress maintenance. Since everything is static (`.output/public`), moving is simple, but the `_headers` rules, the 404 page, the www redirect and `robots.txt`, which Cloudflare manages today, must be rebuilt in nginx or Caddy.',
        es: 'La web se ha caído en España durante partidos de fútbol: LaLiga bloquea IPs de Cloudflare que comparte con otras webs. El plan es un VPS propio de unos 5 € al mes, muy por debajo de los 47 € del mantenimiento de WordPress. Al ser todo estático (`.output/public`), mudarse es sencillo, pero las cabeceras de `_headers`, la página 404, la redirección de www y `robots.txt`, que hoy gestiona Cloudflare, hay que rehacerlos en nginx o Caddy.',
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
    year: '2025–2026',
    role: {
      en: 'Individual design and development of the original site, with no AI: brand, logo, yellow-and-black palette, style guide and video editing. In the refactor, planning, decisions and review, with AI-assisted implementation.',
      es: 'Diseño y desarrollo individual de la web original, sin IA: marca, logo, paleta amarilla y negra, guía de estilo y edición de vídeo. En el refactor, planificación, decisiones y revisión, con implementación asistida por IA.',
    },
    deployment: 'DEMO',
    repo: 'PUBLIC',
    category: 'FRONTEND',
    badges: ['OPEN_SOURCE', 'SPA'],
    summary: {
      en: 'A fictional climbing brand created from scratch (graded 10 in Web Interface Design) and later rebuilt as a maintainable, measured site, without changing its look.',
      es: 'Marca de escalada ficticia creada desde cero (10 en Diseño de Interfaces Web) y rehecha después como web mantenible y medida, sin cambiar su aspecto.',
    },
    context: {
      en: 'Oasis Climb is a fictional climbing brand with a website: news, world rankings and records, and a form to register routes, which is an interface and does not save data. I made it alone for a university course, graded 10 with a final defence. The brand is my own work: the logo, the yellow-and-black palette, the style guide and the video editing; only the footage and photos come from Freepik. Later I rebuilt it to make it maintainable, measuring the original first so the before and after are comparable.',
      es: 'Oasis Climb es una marca de escalada ficticia con su web: noticias, clasificaciones mundiales y récords, y un formulario para registrar rutas, que es una interfaz y no guarda datos. La hice en solitario para una asignatura universitaria, con un 10 y defensa final. La marca es obra mía: el logo, la paleta amarilla y negra, la guía de estilo y la edición de vídeo; solo las grabaciones y fotos son de Freepik. Después la rehice para que fuese mantenible, midiendo antes la original para que el antes y el después sean comparables.',
    },
    decisions: [
      {
        title: {
          en: 'Vue over Angular and React',
          es: 'Vue en lugar de Angular y React',
        },
        description: {
          en: 'I compared the three frameworks. A senior developer outside the course recommended Vue and I was already learning it, so I chose Vue 3 over Angular and React. The cost is JavaScript: it grew from 79 kB to 116 kB gzipped.',
          es: 'Comparé los tres frameworks. Un desarrollador sénior ajeno a la asignatura me recomendó Vue y ya lo estaba aprendiendo, así que elegí Vue 3 frente a Angular y React. El coste es JavaScript: pasó de 79 kB a 116 kB en gzip.',
        },
      },
      {
        title: {
          en: 'Sass tokens and Reka UI over Tailwind',
          es: 'Tokens Sass y Reka UI en lugar de Tailwind',
        },
        description: {
          en: 'Every brand value lives in one `tokens.scss`, and dialogs, tabs and search use accessible Reka UI parts. I discarded Tailwind because, with a small design and a fixed style guide, it would spread design values through the markup. CSS went from 70 kB to 6 kB gzipped.',
          es: 'Cada valor de marca vive en un único `tokens.scss` y los diálogos, pestañas y el buscador usan piezas accesibles de Reka UI. Descarté Tailwind porque, con un diseño pequeño y una guía de estilo fija, repartiría los valores de diseño por el marcado. El CSS pasó de 70 kB a 6 kB en gzip.',
        },
      },
      {
        title: {
          en: 'Language button, in-browser search and a video-driven carousel',
          es: 'Botón de idioma, búsqueda en el navegador y carrusel por vídeo',
        },
        description: {
          en: 'A button switches language, instead of URL-based languages, and search runs in the browser, instead of a service. The carousel moves on with each video\'s `ended` event, not a timer, and the media was not re-encoded blindly: it was compressed with repeatable scripts, from 55.4 MB to 13.9 MB.',
          es: 'Un botón cambia el idioma, en lugar de idiomas en la URL, y la búsqueda funciona en el navegador, en lugar de un servicio. El carrusel avanza con el evento `ended` de cada vídeo, no con un temporizador, y los medios se comprimieron con scripts repetibles, de 55,4 MB a 13,9 MB.',
        },
      },
    ],
    challenges: [
      {
        en: 'Removing Bootstrap without changing the look: the site was rebuilt section by section on its own styles, and a test now fails if Bootstrap comes back. Tests went from 0 to 117, and a check on GitHub runs on every pull request. Transfer fell from 14.9 MB to 4.9 MB.',
        es: 'Quitar Bootstrap sin cambiar el aspecto: la web se rehízo sección a sección con estilos propios y ahora un test falla si vuelve Bootstrap. Los tests pasaron de 0 a 117 y una comprobación en GitHub se ejecuta en cada pull request. La transferencia bajó de 14,9 MB a 4,9 MB.',
      },
      {
        en: 'Two languages and search without any service, while raising Lighthouse accessibility from 81 to 100 and SEO from 82 to 100. Windows browsers do not draw emoji flags, so ranking countries use SVG flags.',
        es: 'Dos idiomas y búsqueda sin ningún servicio, subiendo a la vez la accesibilidad de Lighthouse de 81 a 100 y el SEO de 82 a 100. Los navegadores de Windows no dibujan las banderas emoji, así que los países del ranking usan banderas SVG.',
      },
    ],
    limitations: [
      {
        en: 'Mobile performance in Lighthouse fell from 92 to 86 and the main content appears later (LCP 2.8 s to 3.5 s), because of the added JavaScript. I accepted it for accessibility, two languages and search. Next step: lazy-load the combobox and the second language.',
        es: 'El rendimiento en móvil de Lighthouse bajó de 92 a 86 y el contenido principal aparece más tarde (LCP de 2,8 s a 3,5 s), por el JavaScript añadido. Lo acepté a cambio de accesibilidad, dos idiomas y búsqueda. Siguiente paso: cargar de forma diferida el combobox y el segundo idioma.',
      },
      {
        en: 'There is no backend: news, rankings and routes are static data, and the route form validates its fields but does not save. The footage and photos come from Freepik, and the edit is my own. It has not been structurally validated with users.',
        es: 'No hay backend: las noticias, rankings y rutas son datos estáticos y el formulario de rutas valida los campos pero no guarda. Las grabaciones y fotos son de Freepik y la edición es mía. No se ha validado estructuralmente con usuarios.',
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
