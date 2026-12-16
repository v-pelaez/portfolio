import type { PortfolioProject } from '../types/portfolio'

// Catálogo ordenado: la posición en el array define el índice visible (01, 02...).
// Textos reescritos en PF-115 siguiendo PF-D100 (capas para RR. HH. y para el lead técnico, sin disculpas, voz única en ES y EN).
// Los textos TODO: son placeholders; `npm run check:content` falla hasta que se sustituyan.
export const projects: readonly PortfolioProject[] = [
  {
    slug: 'compendium',
    title: 'Compendium',
    crossedIndex: 5,
    year: '2026',
    role: {
      en: 'Author of the core and lead maintainer. I decide which features get built and write most of the code. Two teammates challenge my ideas, review the code and advise me on technical matters.',
      es: 'Autor del núcleo y mantenedor principal. Decido qué funcionalidades se implementan y escribo la mayor parte del código. Dos compañeros contrastan mis ideas, revisan el código y me asesoran técnicamente.',
    },
    deployment: 'PRODUCTION',
    repo: 'PRIVATE',
    category: 'FULL_STACK',
    badges: ['PRODUCTION', 'PRIVATE_REPO'],
    summary: {
      en: "A private wiki for tabletop role-playing campaigns, live on its own server, where multiple users share and build one role-playing world. **Each player reads only what their character knows**, so nobody gets spoilers and the lore no longer depends on the Game Master's memory.\n\nThe wiki began as a final project (graded 9.9/10) and keeps evolving with the feedback and suggestions of the people who use it.",
      es: 'Wiki privada para campañas de rol, en producción en su propio servidor, donde varios usuarios comparten y construyen un mismo mundo de rol. **Cada jugador lee solo lo que su personaje sabe**, así que nadie se come *spoilers* y el *lore* deja de depender de la memoria del director de juego.\n\nLa wiki nació como proyecto final (9,9) y sigue evolucionando con el *feedback* y las sugerencias de quienes la usan.',
    },
    context: {
      en: "In a role-playing campaign, each character discovers different things, and part of the game is that what one player knows, the others don't.\n\nIt began as my final project for the Web Application Development degree, and **today it runs in production**, deployed and operated on a server of my own.\n\nBefore it, all the lore depended on what the Game Master told the players. Players' proposals travelled through Discord and could not be shared because they contained secrets, so most of it became oral tradition, and each player kept notes in a different tool.\n\nNow players look up the lore, check it during games, and record their discoveries and their characters' backstories. Even what is improvised during games is kept.",
      es: 'En una campaña de rol, cada personaje descubre cosas distintas, y parte del juego es que lo que sabe un jugador no lo saben los demás.\n\nEmpezó como mi proyecto final del ciclo de Desarrollo de Aplicaciones Web y **hoy está en producción**, desplegado y operado en un servidor propio.\n\nAntes, todo el *lore* dependía de lo que contaba el director de juego. Las propuestas de los jugadores viajaban por Discord y no podían compartirse porque contenían secretos, así que casi todo acababa en transmisión oral, y cada jugador guardaba sus notas en una herramienta distinta.\n\nAhora los jugadores consultan el lore, lo comprueban durante las partidas y registran sus descubrimientos y los trasfondos de sus personajes. Se conserva incluso lo improvisado durante las partidas.',
    },
    decisions: [
      {
        title: {
          en: 'Each player sees only what their character knows',
          es: 'Cada jugador ve solo lo que su personaje sabe',
        },
        description: {
          en: '**The secret lives not in the page but in each text or image fragment**, which carries a `knowledge_id`. Every entry is written once, and each character sees only what they know. I discarded per-page permissions because they forced duplicating entries, one for the Game Master and one for the players, and the copies multiplied when two groups shared the world or a player joined two campaigns.',
          es: '**El secreto no vive en la página, sino en cada fragmento de texto o imagen**, que lleva un `knowledge_id`. Así cada entrada se escribe una sola vez y cada personaje ve únicamente lo que conoce. Descarté los permisos por página porque obligaban a duplicar las entradas, una para el director de juego y otra para los jugadores, y las copias se multiplicaban cuando dos grupos compartían el mundo o un jugador estaba en dos campañas.',
        },
      },
      {
        title: {
          en: 'Players propose changes without seeing the whole entry',
          es: 'Los jugadores proponen cambios sin ver la entrada entera',
        },
        description: {
          en: 'Along with permissions, this is the heart of the project. A player can propose changes to an entry they cannot see in full without erasing what is hidden from them. The **blind rebase** compares their version with the base fragment by fragment: hidden content travels without its text, and each conflict (edit against edit, delete against edit, edit against delete) has explicit resolution options. I discarded overwriting the whole entry, because it would erase what the player cannot see, and blocking edits for anyone who cannot see it all, because most players would be left unable to contribute, and the wiki grows with their discoveries.',
          es: 'Es, junto con los permisos, el corazón del proyecto. Un jugador puede proponer cambios en una entrada que no ve completa sin borrar lo que tiene oculto. El **rebase a ciegas** compara su versión con la base fragmento a fragmento: lo oculto viaja sin contenido, y cada conflicto (edición contra edición, borrado contra edición y edición contra borrado) tiene opciones explícitas de resolución. Descarté sobrescribir la entrada entera, porque borraría lo que el jugador no puede ver, e impedir editar a quien no la ve completa, porque la mayoría de los jugadores se quedarían sin poder aportar, y la wiki crece con sus descubrimientos.',
        },
      },
      {
        title: {
          en: 'Leaving a faction does not erase what a character knew',
          es: 'Quien sale de una facción conserva lo que sabía',
        },
        description: {
          en: "**Faction access is copied to the character**: on joining, it receives the secrets the faction already holds, and when a secret is assigned to a faction it is copied to its members. I discarded computing it on every read from current membership, because leaving a faction would also erase the character's past.",
          es: '**El acceso por facción se copia al personaje**: al entrar recibe los secretos que la facción ya tiene, y cuando se asigna un secreto a la facción, se copia a sus miembros. Descarté calcularlo en cada lectura según la pertenencia actual, porque salir de la facción borraría también el pasado del personaje.',
        },
      },
    ],
    challenges: [
      {
        en: 'The groups already organise their games on Discord, so that is where feedback and suggestions arrive. **An automation logs them**, and improvements and new features come out of them. Since we started maintaining it as a small team, we have also improved the interface and efficiency. Telegram is where both the team and the players talk day to day, so we added an integration to take quick notes and look up the lore without opening the wiki.',
        es: 'Los grupos ya organizan sus partidas en Discord, así que es ahí donde llegan el *feedback* y las sugerencias. **Una automatización los registra**, y de ellos salen mejoras y nuevas funcionalidades. Desde que lo mantenemos como un equipo pequeño, también hemos mejorado la interfaz y la eficiencia. Telegram es donde el equipo y los jugadores hablan a diario, así que añadimos una integración para tomar notas rápidas y consultar el *lore* sin abrir la wiki.',
      },
      {
        en: 'After the MVP I hardened the security. **Approving a proposal became atomic**, so a failure midway or a double click cannot leave the lore half-applied, and a security fix closed public registration and limited who can edit other users.',
        es: 'Tras el MVP reforcé la seguridad. **La aprobación de una propuesta pasó a ser atómica**, de modo que un fallo a medias o un doble clic no dejan el *lore* a medio aplicar, y un arreglo de seguridad cerró el registro público y limitó quién puede editar a otros usuarios.',
      },
    ],
    limitations: [
      {
        en: '**Each installation handles a single world**. It was a scope decision: supporting several would mean separating users, content, Game Masters and settings in every entity, a large extension for the time I had and one I did not need. For different settings, two installations isolate users, content and Game Masters better.',
        es: '**Cada instalación gestiona un solo mundo**. Fue una decisión de alcance: admitir varios exigiría separar usuarios, contenido, directores de juego y ambientación en cada entidad, una ampliación grande para el tiempo del que disponía y que no necesitaba. Para ambientaciones distintas, dos instalaciones aíslan mejor los usuarios, el contenido y los directores.',
      },
    ],
    takeaways: {
      en: 'Turning a course project into a real tool for people I know changed how I see development. **Every feature now starts from what users need**, not just my own judgement, and I learn from my teammates’ code reviews.',
      es: 'Convertir un proyecto formativo en una herramienta real para gente que conozco cambió mi forma de ver el desarrollo. Ahora **cada funcionalidad parte de lo que necesitan los usuarios**, no solo de mi criterio, y aprendo de las revisiones de código de mis compañeros.',
    },
    stack: [
      'Vue 3',
      'PrimeVue',
      'Tailwind CSS',
      'NestJS',
      'TypeORM',
      'PostgreSQL',
      'TypeScript',
      'Docker',
      'Nginx',
    ],
    links: {},
    // Capturas en modo oscuro con una campaña ficticia (PF-158): ficha de un personaje como la ve su jugador, comparativa de cambios de una propuesta, editor de fragmentos y búsqueda con retratos. El vídeo demo (PF-26) las usará de póster
    media: {
      kind: 'image',
      images: [
        {
          src: '/images/projects/compendium-1.jpg',
          width: 1600,
          height: 806,
          alt: {
            en: 'Compendium character sheet as its player sees it: portrait, faction and class, and only the lore fragments the character knows, each tagged with its secret and who knows it',
            es: 'Ficha de personaje de Compendium tal como la ve su jugadora: retrato, facciones y clase, y solo los fragmentos de lore que el personaje conoce, cada uno marcado con su secreto y quién lo conoce',
          },
        },
        {
          src: '/images/projects/compendium-2.jpg',
          width: 1600,
          height: 806,
          alt: {
            en: 'Compendium change comparison for a proposal from a player: three lore fragments marked as modified, with the removed sentences struck through in red and the added ones highlighted in green',
            es: 'Comparativa de cambios de una propuesta de un jugador en Compendium: tres fragmentos de lore marcados como modificados, con las frases quitadas tachadas en rojo y las añadidas resaltadas en verde',
          },
        },
        {
          src: '/images/projects/compendium-3.jpg',
          width: 1600,
          height: 806,
          alt: {
            en: 'Compendium lore fragment editor with a new secret fragment half written: knowledge it requires, title and text still in progress',
            es: 'Editor de fragmentos de lore de Compendium con un fragmento secreto nuevo a medio escribir: conocimiento necesario, título y texto aún en curso',
          },
        },
        {
          src: '/images/projects/compendium-4.jpg',
          width: 1600,
          height: 806,
          alt: {
            en: 'Compendium search listing with four fictional characters, a barbarian, a druid, a bard and a cleric, shown as cards with their portraits',
            es: 'Listado de búsqueda de Compendium con cuatro personajes ficticios, un bárbaro, una druida, un bardo y un clérigo, en tarjetas con sus retratos',
          },
        },
      ],
      alt: {
        en: 'Compendium character sheet as its player sees it: portrait, faction and class, and only the lore fragments the character knows, each tagged with its secret and who knows it',
        es: 'Ficha de personaje de Compendium tal como la ve su jugadora: retrato, facciones y clase, y solo los fragmentos de lore que el personaje conoce, cada uno marcado con su secreto y quién lo conoce',
      },
    },
  },
  {
    slug: 'gearflow-api',
    title: 'gearflow-api',
    crossedIndex: 6,
    year: '2026',
    role: {
      en: 'Sole developer: design, architecture and testing.',
      es: 'Desarrollador único: diseño, arquitectura y pruebas.',
    },
    deployment: 'DEMO',
    repo: 'PUBLIC',
    category: 'BACKEND',
    badges: ['OPEN_SOURCE', 'BACKEND_API'],
    summary: {
      en: 'A rental API for audiovisual equipment, built for small businesses that need to set up their logistics quickly: it takes each order from booking to return, including maintenance margins and unit swaps.\n\nIts design decisions are documented in the repository and were **reviewed by a senior developer**. Automated tests cover the hard cases, such as two simultaneous requests for the same equipment.',
      es: 'API de alquiler de equipo audiovisual para pymes que necesitan montar su logística con rapidez: lleva cada pedido de la reserva a la devolución, con los márgenes de mantenimiento y los cambios de unidad incluidos.\n\nSus decisiones de diseño están documentadas en el repositorio y **las ha revisado un desarrollador senior**. Las pruebas automáticas cubren los casos difíciles, como dos peticiones simultáneas sobre el mismo equipo.',
    },
    context: {
      en: 'During a company-sponsored corporate bootcamp, I built **a warehouse, inventory and order system** for real use in Appian (a *low-code* platform, that is, visual programming).\n\ngearflow-api is its logistics core, rewritten in NestJS and TypeScript, the ecosystem where I am most at home. Appian needs its own environment and cannot be shown openly, so **this repository is how I show my backend work**.\n\nI chose rental over sale because it adds the challenge of time: dates, returns and maintenance. The catalogue uses audiovisual equipment as the example because of my previous professional stage, but the booking, availability and maintenance logic works for renting any physical inventory by dates: vehicles, machinery or technical equipment.\n\nA live instance runs on my own server with a concurrency [playground](https://gearflow.vpelaez.com/demo) and interactive [API documentation](https://gearflow.vpelaez.com/api/docs); it can also be started locally with Docker following the [README instructions](https://github.com/v-pelaez/gearflow-api#quick-start).',
      es: 'Durante un bootcamp corporativo becado por la empresa, desarrollé en Appian (una plataforma *low-code*, de programación visual) **un sistema de almacenes, inventario y pedidos** para un uso real.\n\ngearflow-api es su núcleo logístico, reescrito en NestJS y TypeScript, el ecosistema en el que mejor me muevo. Appian necesita su propio entorno y no puede enseñarse en abierto, así que **este repositorio es la forma de mostrar mi trabajo de backend**.\n\nElegí el alquiler frente a la venta porque añade el reto del tiempo: fechas, devoluciones y mantenimiento. El catálogo usa equipo audiovisual como ejemplo por mi etapa profesional anterior, pero la lógica de reservas, disponibilidad y mantenimiento sirve para alquilar por fechas cualquier inventario físico: vehículos, maquinaria o equipos técnicos.\n\nHay una instancia en línea en mi propio servidor con un [*playground* de concurrencia](https://gearflow.vpelaez.com/demo) y la [documentación interactiva de la API](https://gearflow.vpelaez.com/api/docs); también puede levantarse en local con Docker siguiendo las [instrucciones del README](https://github.com/v-pelaez/gearflow-api#quick-start).',
    },
    decisions: [
      {
        title: {
          en: 'A scope limited to the logistics core',
          es: 'Un alcance acotado al núcleo logístico',
        },
        description: {
          en: 'I built **only the logistics core** of the original system and left out the full application: customer risk assessment, invoices, Excel import, picking and operator interfaces. With limited time, I wanted to show judgement, decision-making and command of the stack, not deliver a complete application.',
          es: 'Construí **solo el núcleo logístico** del sistema original y dejé fuera la aplicación completa: evaluación de riesgo de clientes, facturas, importación desde Excel, picking e interfaces de operarios. Con el tiempo acotado, quería demostrar criterio, toma de decisiones y dominio del stack, no entregar una aplicación completa.',
        },
      },
      {
        title: {
          en: 'The same equipment is never booked twice',
          es: 'Un mismo equipo nunca se reserva dos veces',
        },
        description: {
          en: 'Avoiding overlaps is a requirement; the decision was where to enforce it. A camera rented from the 1st to the 5th is still available on the 10th: only the real dates of each rental, plus maintenance days, are blocked, and **the database itself prevents booking it twice**, through a PostgreSQL exclusion constraint (`EXCLUDE USING gist`) that answers with a 409 (conflict) error. I discarded marking the unit as "reserved", because it would block free future dates, and checking only in code, because two simultaneous requests could slip through together. It is documented in architecture decision record ([ADR 0001](https://github.com/v-pelaez/gearflow-api/blob/main/docs/adr/0001-half-open-date-ranges-and-exclude-constraint.md)).',
          es: 'Evitar los solapes es un requisito; la decisión fue dónde garantizarlo. Una cámara alquilada del 1 al 5 sigue disponible el día 10: solo se bloquean las fechas reales de cada alquiler, más los días de mantenimiento, y **es la base de datos la que impide reservarla dos veces**, con una restricción de exclusión de PostgreSQL (`EXCLUDE USING gist`) que responde con un error 409 (conflicto). Descarté marcar la unidad como «reservada», porque bloquearía fechas futuras libres, y comprobarlo solo en el código, porque dos peticiones simultáneas podrían pasar a la vez. Está documentado en el registro de decisión de arquitectura ([ADR 0001](https://github.com/v-pelaez/gearflow-api/blob/main/docs/adr/0001-half-open-date-ranges-and-exclude-constraint.md)).',
        },
      },
      {
        title: {
          en: 'The customer books a model; the company controls the unit',
          es: 'El cliente reserva un modelo; la empresa controla la unidad',
        },
        description: {
          en: "The customer **books a model and a quantity, not a specific unit**. I discarded letting them choose the unit: the customer cares about the model, the company about the serial number, to know exactly which equipment goes out and that the same one comes back. That way the business can replace or reassign units at the last minute without touching the customer's order. [ADR 0027](https://github.com/v-pelaez/gearflow-api/blob/main/docs/adr/0027-booking-by-model-and-web-channel.md).",
          es: 'El cliente **reserva un modelo y una cantidad, no una unidad concreta**. Descarté que elija la unidad: al cliente le importa el modelo y a la empresa, el número de serie, para saber qué equipo exacto sale y que vuelve ese mismo. Así el negocio puede sustituir o reasignar unidades de última hora sin tocar el pedido del cliente. [ADR 0027](https://github.com/v-pelaez/gearflow-api/blob/main/docs/adr/0027-booking-by-model-and-web-channel.md).',
        },
      },
      {
        title: {
          en: 'A development workflow with three quality controls',
          es: 'Un flujo de desarrollo con tres controles de calidad',
        },
        description: {
          en: 'I planned the scope and designed and audited every epic and ticket before implementing them with AI assistance. A second model reviewed each change, and a senior developer specialised in the stack reviewed the result and **pointed out 13 improvements**, which were merged into the main branch. I discarded generating code without a plan or review: what matters is making good decisions and testing them.',
          es: 'Planifiqué el alcance y diseñé y audité cada épica y cada ticket antes de implementarlos con ayuda de IA. Un segundo modelo revisaba cada cambio, y un desarrollador senior especialista en el stack revisó el resultado y **señaló 13 mejoras**, que se integraron en la rama principal. Descarté generar código sin plan ni revisión: lo importante es decidir bien y contrastar esas decisiones.',
        },
      },
    ],
    challenges: [
      {
        en: 'Showing that it holds under simultaneous requests. An end-to-end test against a real PostgreSQL fires 10 simultaneous confirmations for the same unit and dates: **exactly one wins, the other nine get a 409** and there is never a server error. The `/demo` playground shows it with five parallel confirmations: one confirmed, four rejected.',
        es: 'Demostrar que aguanta peticiones simultáneas. Una prueba de extremo a extremo contra un PostgreSQL real lanza 10 confirmaciones simultáneas sobre la misma unidad y fechas: **gana exactamente una, las otras nueve reciben un 409** y nunca hay un error de servidor. El *playground* `/demo` lo muestra con cinco confirmaciones en paralelo: una confirmada y cuatro rechazadas.',
      },
      {
        en: 'Making the decisions checkable. The repository documents [36 architecture decisions](https://github.com/v-pelaez/gearflow-api/tree/main/docs/adr) (ADR), two of them superseded by later ones, with their context, discarded alternatives and consequences.',
        es: 'Hacer las decisiones comprobables. El repositorio documenta [36 decisiones de arquitectura](https://github.com/v-pelaez/gearflow-api/tree/main/docs/adr) (ADR), dos de ellas sustituidas por otras posteriores, con su contexto, las alternativas descartadas y las consecuencias.',
      },
      {
        en: 'Putting the requirement to the test with a real case. A web channel lets in-store and online rentals hit the same inventory at once, which is where the no-overlap requirement would break. The API documentation uses Scalar instead of Swagger UI because it is easier for reviewers ([ADR 0017](https://github.com/v-pelaez/gearflow-api/blob/main/docs/adr/0017-scalar-instead-of-swagger-ui.md)).',
        es: 'Poner a prueba el requisito con un caso real. Un canal web permite alquilar en tienda y en línea a la vez sobre el mismo inventario, que es la situación donde el requisito de no solapes se rompería. La documentación de la API usa Scalar en lugar de Swagger UI por ser más cómoda para quien la revisa ([ADR 0017](https://github.com/v-pelaez/gearflow-api/blob/main/docs/adr/0017-scalar-instead-of-swagger-ui.md)).',
      },
      {
        en: 'What happens when equipment comes back late. A maintenance job or a return that exceeds the reserved margin is rejected with a 409 when the order is prepared, and swapping the unit is the way out. It is documented in [ADR 0028](https://github.com/v-pelaez/gearflow-api/blob/main/docs/adr/0028-maintenance-overrun-returns-409.md) and [0029](https://github.com/v-pelaez/gearflow-api/blob/main/docs/adr/0029-explicit-unit-id-on-swap.md).',
        es: 'Qué pasa si el equipo vuelve tarde. Un mantenimiento o una devolución que supera el margen reservado se rechaza con un 409 al preparar el pedido, y el cambio de unidad es la salida. Está documentado en los [ADR 0028](https://github.com/v-pelaez/gearflow-api/blob/main/docs/adr/0028-maintenance-overrun-returns-409.md) y [0029](https://github.com/v-pelaez/gearflow-api/blob/main/docs/adr/0029-explicit-unit-id-on-swap.md).',
      },
      {
        en: 'Getting the demo ready to be shared. In demo mode, the data **returns to a known state after 12 hours** or on demand, so one visitor cannot leave it broken for the next. Requests are limited in two layers: per IP before authentication, to stop floods, and per user after it, so an office sharing one connection is not blocked as a single visitor.',
        es: 'Dejar la demo lista para compartirla. En modo demo, los datos **vuelven a un estado conocido a las 12 horas** o bajo demanda, así que un visitante no puede dejarla rota para el siguiente. Las peticiones se limitan en dos capas: por IP antes de autenticar, para frenar avalanchas, y por usuario después, de modo que una oficina que comparte conexión no se bloquea como si fuera un único visitante.',
      },
    ],
    limitations: [
      {
        en: 'The web channel uses **a single shared API key** and has no customer accounts, because it is a demonstration. The next step is one key per customer and a more complete security structure.',
        es: 'El canal web usa **una sola clave de API compartida** y no tiene cuentas de cliente, porque es una demostración. El siguiente paso es una clave por cliente y una estructura de seguridad más completa.',
      },
      {
        en: 'Access tokens are checked without querying the database, which keeps every request cheap. The trade-off is that after logging out **a token stays valid until it expires, at most 15 minutes**, while the session behind it is revoked at once. In a multi-instance deployment, the next step would be moving to shared state (for example, Redis) so they can be revoked on logout.',
        es: 'Los tokens de acceso se comprueban sin consultar la base de datos, lo que abarata cada petición. La contrapartida es que, tras cerrar sesión, **un token sigue siendo válido hasta que caduca, 15 minutos como máximo**, mientras que la sesión que lo respalda se revoca al instante. En un despliegue con varias instancias, el siguiente paso sería pasar a un estado compartido (por ejemplo, Redis) para poder revocarlos al cerrar sesión.',
      },
      {
        en: 'The request rate limit **lives in memory**: it works per instance and resets with it. In a multi-instance deployment, it would also move to shared state (for example, Redis).',
        es: 'El límite de peticiones **vive en memoria**: funciona por instancia y se reinicia con ella. En un despliegue con varias instancias, también pasaría a un estado compartido (por ejemplo, Redis).',
      },
    ],
    takeaways: {
      en: 'What added the most value was **discussing the product and its decisions before writing a line of code**. Deciding well means questioning every option, and a senior developer’s review taught me what to look for from now on.',
      es: 'Lo que más valor aportó fue **discutir el producto y sus decisiones antes de escribir una línea de código**. Decidir bien exige cuestionar cada opción, y la revisión de un desarrollador senior me enseñó en qué fijarme a partir de ahora.',
    },
    stack: [
      'NestJS',
      'TypeScript',
      'PostgreSQL',
      'Prisma',
      'Scalar',
      'Vitest',
      'Supertest',
      'Docker',
      'GitHub Actions',
    ],
    links: {
      live: 'https://gearflow.vpelaez.com/demo',
      apiDocs: 'https://gearflow.vpelaez.com/api/docs',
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
        address: 'gearflow.vpelaez.com/demo',
        caption: {
          en: 'The live `/demo` playground, firing five parallel confirmations.',
          es: 'El *playground* `/demo` en línea, lanzando cinco confirmaciones en paralelo.',
        },
        alt: {
          en: 'Screenshot of the /demo playground at gearflow.vpelaez.com/demo: five parallel confirmations for the same unit and dates, one confirmed and four rejected with 409',
          es: 'Captura del playground /demo en gearflow.vpelaez.com/demo: cinco confirmaciones en paralelo para la misma unidad y fechas, una confirmada y cuatro rechazadas con 409',
        },
      },
    },
  },
  {
    slug: 'hnospelaez',
    title: 'Hnos. Peláez',
    crossedIndex: 6,
    year: '2026',
    role: {
      en: 'Brand, workshop photography and the site from scratch in Nuxt. Afterwards, a technical review of SEO, accessibility, privacy and performance.',
      es: 'Marca, fotografía del taller y web desde cero en Nuxt. Después, una revisión técnica de SEO, accesibilidad, privacidad y rendimiento.',
    },
    deployment: 'PRODUCTION',
    repo: 'PUBLIC',
    category: 'FRONTEND',
    badges: ['PRODUCTION', 'OPEN_SOURCE', 'CLIENT'],
    summary: {
      en: 'Website for a carpentry workshop in Huelva, with brand, photography and site all made from scratch.\n\nIt replaces a WordPress site with a €47-a-month maintenance plan. The new site has no server or content management system to maintain, the only cost is the domain, and after a technical review it **scores 100 in SEO and accessibility**.',
      es: 'Web de una carpintería de Huelva, con marca, fotografía y sitio hechos desde cero.\n\nSustituye a un WordPress con un plan de mantenimiento de 47 € al mes. La nueva web no tiene servidor ni gestor de contenidos que mantener, el único coste es el dominio y, tras una revisión técnica, **obtiene 100 en SEO y en accesibilidad**.',
    },
    context: {
      en: "My father's carpentry workshop, now run by my brothers, had a WordPress site. It was slow to navigate, ranked poorly in search and **its maintenance cost €47 a month**.\n\nI designed the brand, took photos of the workshop and rebuilt the site as a static one. Real work for a real business.",
      es: 'La carpintería de mi padre, que hoy llevan mis hermanos, tenía una web en WordPress. Era lenta de navegar, se posicionaba mal en los buscadores y **su mantenimiento costaba 47 € al mes**.\n\nDiseñé la marca, hice las fotos del taller y reconstruí la web como un sitio estático. Un trabajo real para un negocio real.',
    },
    decisions: [
      {
        title: {
          en: 'A site with no server or content management system to maintain',
          es: 'Una web sin servidor ni gestor de contenidos que mantener',
        },
        description: {
          en: 'The site went **from a €47-a-month maintenance offer to €0**: only the annual domain is paid for. Every page is generated in advance with Nuxt and the catalogue is a versioned JSON file, so there is no content management system to update. The catalogue changes only a few times a year, so editing a JSON file and regenerating the site is a matter of minutes. A content management system would add cost and maintenance for something that rarely changes. I discarded staying on WordPress because of that cost and the maintenance load.',
          es: 'La web pasó **de una oferta de mantenimiento de 47 € al mes a 0 €**: solo se paga el dominio anual. Todas las páginas se generan de antemano con Nuxt y el catálogo es un archivo JSON versionado, así que no hay gestor de contenidos que actualizar. El catálogo cambia solo unas pocas veces al año, así que editar un JSON y regenerar la web es cuestión de minutos. Un gestor de contenidos añadiría coste y mantenimiento para algo que casi nunca cambia. Descarté seguir con WordPress por ese coste y por la carga de mantenimiento.',
        },
      },
      {
        title: {
          en: 'Reusable components instead of hand-written HTML',
          es: 'Componentes reutilizables en lugar de HTML escrito a mano',
        },
        description: {
          en: 'I chose Nuxt and Vue for **development speed**, not for runtime performance: header, footer and catalogue cards are components I write once and fill from JSON, and static generation still sends visitors ready-made HTML. I discarded hand-written HTML and CSS: it would have shipped less JavaScript but taken longer to build and maintain.',
          es: 'Elegí Nuxt y Vue por **rapidez de desarrollo**, no por rendimiento en el navegador: cabecera, pie y tarjetas del catálogo son componentes que escribo una vez y relleno desde JSON, y la generación estática sigue enviando al visitante HTML ya hecho. Descarté HTML y CSS a mano: habría enviado menos JavaScript, pero habría tardado más en construirse y mantenerse.',
        },
      },
      {
        title: {
          en: 'Direct contact by WhatsApp and email, with no form',
          es: 'Contacto directo por WhatsApp y correo, sin formulario',
        },
        description: {
          en: 'WhatsApp (`wa.me`) and email (`mailto:`) links replace a contact form, which would have needed a server and spam protection.',
          es: 'Los enlaces de WhatsApp (`wa.me`) y de correo (`mailto:`) sustituyen a un formulario, que habría necesitado un servidor y protegerse del spam.',
        },
      },
    ],
    challenges: [
      {
        en: "Making the visitor's cookie choice actually work. The banner did not apply the choice and a second banner duplicated the logic; I merged them into one. With Google's consent mode (Consent Mode v2), every signal starts denied and the analytics script loads only if the visitor accepts. Network traces show **zero requests to Google before accepting or after rejecting**, and a footer link reopens the banner.",
        es: 'Hacer que la elección de cookies del visitante funcione. El banner no aplicaba la elección y un segundo banner duplicaba la lógica; los unifiqué en uno solo. Con el modo de consentimiento de Google (Consent Mode v2), todas las señales empiezan denegadas y el script de analítica solo se carga si el visitante acepta. Las trazas de red muestran **cero peticiones a Google antes de aceptar o tras rechazar**, y un enlace en el pie reabre el banner.',
      },
      {
        en: 'Measuring before claiming. The technical review of the preview version raised **accessibility from 95 to 100 and best practices from 82 to 100**. In production (Lighthouse 13.6, mobile, median of three runs), SEO and accessibility are 100 and the main content appears in about 0.7 seconds. Best practices reads 81 because of an anti-bot script that Cloudflare injects, and performance is 74.',
        es: 'Medir antes de afirmar. La revisión técnica de la versión de prueba subió **la accesibilidad de 95 a 100 y las buenas prácticas de 82 a 100**. En producción (Lighthouse 13.6, móvil, mediana de tres ejecuciones), SEO y accesibilidad son 100 y el contenido principal aparece en unos 0,7 segundos. Las buenas prácticas marcan 81 por un script antibots que inyecta Cloudflare, y el rendimiento es 74.',
      },
      {
        en: 'Making the site easy to find. Every page is generated in advance with its own title, description, canonical address and social preview, and the sitemap leaves the legal pages out.',
        es: 'Hacer que la web sea fácil de encontrar. Cada página se genera de antemano con su propio título, descripción, dirección canónica y vista previa para redes sociales, y el sitemap deja fuera las páginas legales.',
      },
      {
        en: 'Keeping the hosting setup versioned. I removed leftover GitHub Pages files and added `wrangler.jsonc` and `public/_headers` (security and cache headers) to the repository, so the configuration is reviewed in pull requests and can be rewritten for another server. I also restored type checking, which was failing under TypeScript 7: it now passes and runs with the other checks on every pull request.',
        es: 'Dejar el alojamiento versionado. Eliminé restos de GitHub Pages y añadí al repositorio `wrangler.jsonc` y `public/_headers` (cabeceras de seguridad y de caché), de modo que la configuración se revisa en pull requests y se puede reescribir para otro servidor. También recuperé la comprobación de tipos, que fallaba bajo TypeScript 7: ahora pasa y se ejecuta con el resto de comprobaciones en cada pull request.',
      },
    ],
    limitations: [
      {
        en: "Cloudflare serves many websites from the same IP addresses. During football matches, LaLiga's court-ordered blocks against illegal streaming cut off some of those addresses in Spain, and **this site can become unreachable along with them**. The next step is a server of its own at around €5 a month, far below the €47 of WordPress maintenance. Since everything is static (`.output/public`), moving is simple: only the headers, the 404 page, the `www` redirect and `robots.txt`, which Cloudflare manages today, must be rebuilt in nginx or Caddy.",
        es: 'Cloudflare sirve muchas webs desde las mismas direcciones IP. Durante los partidos de fútbol, los bloqueos que LaLiga ha obtenido por vía judicial contra la emisión ilegal cortan en España algunas de esas direcciones, y **esta web puede quedar inaccesible junto con ellas**. El siguiente paso es un servidor propio de unos 5 € al mes, muy por debajo de los 47 € del mantenimiento de WordPress. Como todo es estático (`.output/public`), mudarse es sencillo: solo hay que rehacer en nginx o Caddy las cabeceras, la página 404, la redirección de `www` y `robots.txt`, que hoy gestiona Cloudflare.',
      },
    ],
    takeaways: {
      en: 'It was my first project with search visibility as a goal from the start. I learned that **SEO is built throughout a project**, from the site’s structure to the final details.',
      es: 'Fue mi primer proyecto con el posicionamiento en buscadores como objetivo desde el principio. Aprendí que **el SEO se construye durante todo el proyecto**, desde la estructura del sitio hasta los últimos detalles.',
    },
    stack: [
      'Nuxt 4',
      'Vue 3',
      'TypeScript',
      'Tailwind CSS',
      'PrimeVue (unstyled)',
      'Cloudflare Workers',
    ],
    links: {
      live: 'https://hermanospelaez.com',
      github: 'https://github.com/v-pelaez/hnospelaez',
    },
    // Una sola captura (PF-158): la portada con el botón completo. El resto de vistas muestran datos personales reales del taller
    media: {
      kind: 'image',
      images: [
        {
          src: '/images/projects/hnospelaez-1.jpg',
          width: 1600,
          height: 806,
          alt: {
            en: 'Home page of the Hermanos Peláez website: workshop logo, headline about custom carpentry and cabinetmaking, and the "Hablar con el taller" call-to-action button',
            es: 'Portada del sitio web de Hermanos Peláez: logotipo del taller, titular sobre carpintería a medida y ebanistería, y el botón «Hablar con el taller»',
          },
        },
      ],
      alt: {
        en: 'Desktop screenshot of the Hermanos Peláez website',
        es: 'Captura de escritorio del sitio web de Hermanos Peláez',
      },
    },
  },
  {
    slug: 'oasis-climb-ui',
    title: 'Oasis Climb UI',
    crossedIndex: 9,
    year: '2025–2026',
    role: {
      en: 'Interface design, brand and development of the original site. Afterwards, planning, tested decisions and review of its refactor.',
      es: 'Diseño de interfaz, marca y desarrollo de la web original. Después, planificación, decisiones contrastadas y revisión de su refactor.',
    },
    deployment: 'DEMO',
    repo: 'PUBLIC',
    category: 'FRONTEND',
    badges: ['OPEN_SOURCE'],
    summary: {
      en: 'A fictional climbing brand created from scratch, with logo, palette, style guide and video, graded 10 in Web Interface Design after a final presentation.\n\nI later rebuilt it as a maintainable site: I planned and reviewed the change, measured before and after, and kept its visual identity. **The site now weighs 67% less**, tests went from 0 to 117, and accessibility and SEO rose from 81 and 82 to 100.',
      es: 'Marca de escalada ficticia creada desde cero, con logo, paleta, guía de estilo y vídeo, y un 10 en Diseño de Interfaces Web con defensa final.\n\nDespués la reconstruí como una web mantenible: planifiqué y revisé el cambio, medí antes y después y conservé su identidad visual. **La web pesa ahora un 67 % menos**, los tests pasaron de 0 a 117 y la accesibilidad y el SEO, de 81 y 82 a 100.',
    },
    context: {
      en: 'Oasis Climb is a fictional climbing brand with its website, designed for an average climber: news, world rankings and records, and an interface to register routes that validates the data but does not save it.\n\nThe best-designed climbing sites were sports shops, and the spaces for climbers were weak on design, so I proposed **a portal with the visual level of a sports brand**.\n\nI designed it for the Web Interface Design course, where it was graded 10 after a final presentation. The brand is my own work: the logo, the palette, the style guide and the video editing.\n\nLater I rebuilt it to make it maintainable: I planned and reviewed the change, checked the decisions against the documentation, and **measured the original before touching it**, so the before and after are comparable.',
      es: 'Oasis Climb es una marca de escalada ficticia con su web, pensada para un escalador medio: noticias, clasificaciones mundiales y récords, y una interfaz para registrar rutas que valida los datos pero no los guarda.\n\nLas webs de escalada mejor diseñadas eran tiendas deportivas y los espacios para escaladores flojeaban en diseño, así que propuse **un portal con el nivel visual de una marca deportiva**.\n\nLa diseñé para la asignatura Diseño de Interfaces Web, donde obtuvo un 10 tras la defensa final. La marca es obra mía: el logo, la paleta, la guía de estilo y la edición de vídeo.\n\nDespués la reconstruí para que fuese mantenible: planifiqué y revisé el cambio, contrasté las decisiones con la documentación y **medí la original antes de tocarla**, para que el antes y el después sean comparables.',
    },
    decisions: [
      {
        title: {
          en: 'Yellow and black instead of a natural palette',
          es: 'Amarillo y negro en lugar de la paleta natural',
        },
        description: {
          en: 'I chose **yellow and black**, the warning combination, instead of the usual autumn and winter nature palette. It is bold and vibrant, and aims to stand out without disconnecting from the setting. Sharp cuts reinforce the visual language of toughness typical of climbing.',
          es: 'Elegí **amarillo y negro**, la combinación de advertencia, en vez de la paleta otoñal e invernal habitual de la naturaleza. Es atrevida y vibrante, y busca destacar sin desconectarse del entorno. Los cortes afilados refuerzan el lenguaje visual de dureza propio de la escalada.',
        },
      },
      {
        title: {
          en: 'Vue instead of Angular and React',
          es: 'Vue en lugar de Angular y React',
        },
        description: {
          en: 'I weighed Angular and React and **chose Vue**. Its learning curve suited the course timeline, I was already learning it on my own, and a senior developer outside the course recommended it. As a consequence, the JavaScript grew from 79 kB to 116 kB compressed, a trade-off explained under Scope and next steps.',
          es: 'Barajé Angular y React y **elegí Vue**. Su curva de aprendizaje encajaba con el calendario de la asignatura, ya lo estaba aprendiendo por mi cuenta y me lo recomendó un desarrollador senior ajeno al curso. Como consecuencia, el JavaScript pasó de 79 kB a 116 kB comprimido, un compromiso que se explica en Alcance y siguientes pasos.',
        },
      },
      {
        title: {
          en: 'Sass tokens and Reka UI instead of Tailwind',
          es: 'Tokens Sass y Reka UI en lugar de Tailwind',
        },
        description: {
          en: 'Every brand value lives in one `tokens.scss`, and dialogs, tabs and search use accessible Reka UI parts. I discarded Tailwind because, with a small design and a fixed style guide, it would spread design values through the markup. **Styles went from 70 kB to 6 kB compressed**.',
          es: 'Cada valor de marca vive en un único `tokens.scss`, y los diálogos, pestañas y el buscador usan piezas accesibles de Reka UI. Descarté Tailwind porque, con un diseño pequeño y una guía de estilo fija, repartiría los valores de diseño por el marcado. **Los estilos pasaron de 70 kB a 6 kB comprimidos**.',
        },
      },
      {
        title: {
          en: 'Language button, in-browser search and a video-driven carousel',
          es: 'Botón de idioma, búsqueda en el navegador y carrusel por vídeo',
        },
        description: {
          en: "A visible button switches the language instantly, without reloading the page or changing the address. There was no backend, but I wanted to show how search would look and feel, so it runs in the browser over the site's own data. The carousel moves on when each video ends, not on a timer: a timer would cut videos short or overlap them, and every new video would mean measuring its length again. The media was compressed with repeatable scripts, **from 55.4 MB to 13.9 MB**.",
          es: 'Un botón visible cambia el idioma al instante, sin recargar la página ni cambiar la dirección. No había backend, pero quería mostrar cómo se vería y se sentiría el buscador, así que funciona en el navegador sobre los datos propios de la web. El carrusel avanza cuando termina cada vídeo, no con un temporizador: un temporizador cortaría vídeos o los solaparía, y cada vídeo nuevo obligaría a medir de nuevo su duración. Los medios se comprimieron con scripts repetibles, **de 55,4 MB a 13,9 MB**.',
        },
      },
    ],
    challenges: [
      {
        en: 'Keeping the components the course required consistent with one visual language: tags, pagination, dynamic navigation bars, headers and embedded video. They all use the same brand values, and **a test fails if the yellow is written outside the tokens file**.',
        es: 'Mantener los componentes que exigía la asignatura coherentes con un único lenguaje visual: etiquetas, paginación, barras de navegación dinámicas, cabeceras y vídeo integrado. Todos usan los mismos valores de marca, y **un test falla si el amarillo se escribe fuera del archivo de tokens**.',
      },
      {
        en: 'Removing Bootstrap while preserving its visual identity, and measuring the change. I measured the original before touching it and repeated the method afterwards: **the site now weighs 67% less**, production dependencies fell from 9 to 5 and tests went from 0 to 117, with a check on every pull request. Each section now has its own styles, and a test fails if Bootstrap comes back.',
        es: 'Quitar Bootstrap conservando su identidad visual y medir el cambio. Medí la original antes de tocarla y repetí el método después: **la web pesa ahora un 67 % menos**, las dependencias de producción bajaron de 9 a 5 y los tests pasaron de 0 a 117, con una comprobación en cada pull request. Cada sección tiene ahora sus propios estilos y un test falla si vuelve Bootstrap.',
      },
      {
        en: 'Adding two languages and search without any external service, while raising **accessibility from 81 to 100 and SEO from 82 to 100**. Chrome and Edge on Windows show flag emoji as two letters, so the rankings use vector flags.',
        es: 'Añadir dos idiomas y búsqueda sin ningún servicio externo, subiendo a la vez **la accesibilidad de 81 a 100 y el SEO de 82 a 100**. Chrome y Edge en Windows muestran las banderas emoji como dos letras, así que los rankings usan banderas vectoriales.',
      },
    ],
    limitations: [
      {
        en: 'Lighthouse mobile **performance fell from 92 to 86** and the main content takes longer to appear (from 2.8 s to 3.5 s), because of the added JavaScript. I accepted it in exchange for accessibility, two languages and search. The next step is lazy-loading the search dropdown and the second language.',
        es: 'El **rendimiento en móvil de Lighthouse bajó de 92 a 86** y el contenido principal tarda más en aparecer (de 2,8 s a 3,5 s), por el JavaScript añadido. Lo acepté a cambio de accesibilidad, dos idiomas y búsqueda. El siguiente paso es cargar de forma diferida el buscador desplegable y el segundo idioma.',
      },
      {
        en: '**There is no backend**: news, rankings and routes are static data, and the route form validates its fields but does not save. The next step would be a service that stored and shared them.',
        es: '**No hay backend**: noticias, rankings y rutas son datos estáticos, y el formulario de rutas valida los campos pero no guarda. El siguiente paso sería un servicio que las guardara y permitiera compartirlas.',
      },
      {
        en: 'The photos and footage come from Freepik; I edited the video.',
        es: 'Las fotos y las grabaciones son de Freepik; el vídeo lo edité yo.',
      },
      {
        en: 'It has not been tested with users in a structured way. The next step would be testing it with climbers.',
        es: 'No se ha probado con usuarios de forma estructurada. El siguiente paso sería probarlo con escaladores.',
      },
    ],
    takeaways: {
      en: 'Revisiting finished work taught me to **measure before changing anything**, and to see the real impact of a technology migration, even on a small project. That baseline let me show what improved and own what got worse, such as the JavaScript weight after moving to Vue.',
      es: 'Volver sobre un trabajo terminado me enseñó a **medir antes de cambiar nada** y a ver el impacto real de migrar de tecnología, incluso en un proyecto pequeño. Gracias a esa medición de partida pude demostrar qué mejoró y reconocer qué empeoró, como el peso del JavaScript al pasar a Vue.',
    },
    stack: [
      'Vue 3',
      'TypeScript',
      'Vite',
      'Vue Router',
      'vue-i18n',
      'Reka UI',
      'Sass',
      'Vitest',
      'GitHub Actions',
    ],
    links: {
      live: 'https://v-pelaez.github.io/oasis-climb-ui/',
      github: 'https://github.com/v-pelaez/oasis-climb-ui',
    },
    media: {
      kind: 'image',
      images: [
        {
          src: '/images/projects/oasis-climb-ui-1.jpg',
          width: 1600,
          height: 806,
          alt: {
            en: 'Oasis Climb UI home page with its video hero and the tagline “The gaze on high”',
            es: 'Portada de Oasis Climb UI con su carrusel de vídeo y el lema «La mirada en lo alto»',
          },
        },
        {
          src: '/images/projects/oasis-climb-ui-2.jpg',
          width: 1600,
          height: 806,
          alt: {
            en: 'News section of Oasis Climb UI: a grid of article cards about climbing with photo, headline, excerpt and publication time',
            es: 'Sección de novedades de Oasis Climb UI: cuadrícula de tarjetas de artículos de escalada con foto, titular, extracto y hora de publicación',
          },
        },
        {
          src: '/images/projects/oasis-climb-ui-3.jpg',
          width: 1600,
          height: 806,
          alt: {
            en: 'Route registration form of Oasis Climb UI, with technical fields such as name, distance, elevation gain, discipline and grade',
            es: 'Formulario de registro de rutas de Oasis Climb UI, con campos técnicos como nombre, distancia, desnivel, disciplina y dificultad',
          },
        },
        {
          src: '/images/projects/oasis-climb-ui-4.jpg',
          width: 1600,
          height: 806,
          alt: {
            en: 'About us section of Oasis Climb UI with the project mission and an embedded video',
            es: 'Sección «Sobre nosotros» de Oasis Climb UI con la misión del proyecto y un vídeo incrustado',
          },
        },
      ],
      alt: {
        en: 'Desktop screenshot of the Oasis Climb UI home page with its video hero',
        es: 'Captura de escritorio de la portada de Oasis Climb UI con su carrusel de vídeo',
      },
    },
  },
]
