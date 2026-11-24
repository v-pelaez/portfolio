import type { PortfolioProject } from '../types/portfolio'

// Catálogo ordenado: la posición en el array define el índice visible (01, 02...).
// Los textos TODO: son placeholders; `npm run check:content` falla hasta que se sustituyan.
export const projects: readonly PortfolioProject[] = [
  {
    slug: 'compendium',
    title: 'Compendium',
    crossedIndex: 0,
    year: 'TODO: year',
    role: {
      en: 'TODO: Role in Compendium',
      es: 'TODO: Rol en Compendium',
    },
    deployment: 'PRODUCTION',
    repo: 'PRIVATE',
    category: 'FULL_STACK',
    badges: ['PRODUCTION', 'PRIVATE_REPO'],
    summary: {
      en: 'TODO: Write 2-3 sentences in English about what Compendium is and what it demonstrates: the business problem, real constraints and the outcome, in a concrete and verifiable tone.',
      es: 'TODO: Escribir 2-3 frases en español sobre what Compendium is and what it demonstrates: el problema de negocio, las restricciones reales y el resultado, en tono concreto y verificable.',
    },
    context: {
      en: 'TODO: Write 2-3 sentences in English about the context and problem behind Compendium: the business problem, real constraints and the outcome, in a concrete and verifiable tone.',
      es: 'TODO: Escribir 2-3 frases en español sobre the context and problem behind Compendium: el problema de negocio, las restricciones reales y el resultado, en tono concreto y verificable.',
    },
    decisions: [
      {
        title: {
          en: 'TODO: Decision 1 title',
          es: 'TODO: Título de la decisión 1',
        },
        description: {
          en: 'TODO: Write 2-3 sentences in English about architectural decision 1 of Compendium and why it was taken over the alternatives: the business problem, real constraints and the outcome, in a concrete and verifiable tone.',
          es: 'TODO: Escribir 2-3 frases en español sobre architectural decision 1 of Compendium and why it was taken over the alternatives: el problema de negocio, las restricciones reales y el resultado, en tono concreto y verificable.',
        },
      },
      {
        title: {
          en: 'TODO: Decision 2 title',
          es: 'TODO: Título de la decisión 2',
        },
        description: {
          en: 'TODO: Write 2-3 sentences in English about architectural decision 2 of Compendium and why it was taken over the alternatives: the business problem, real constraints and the outcome, in a concrete and verifiable tone.',
          es: 'TODO: Escribir 2-3 frases en español sobre architectural decision 2 of Compendium and why it was taken over the alternatives: el problema de negocio, las restricciones reales y el resultado, en tono concreto y verificable.',
        },
      },
      {
        title: {
          en: 'TODO: Decision 3 title',
          es: 'TODO: Título de la decisión 3',
        },
        description: {
          en: 'TODO: Write 2-3 sentences in English about architectural decision 3 of Compendium and why it was taken over the alternatives: the business problem, real constraints and the outcome, in a concrete and verifiable tone.',
          es: 'TODO: Escribir 2-3 frases en español sobre architectural decision 3 of Compendium and why it was taken over the alternatives: el problema de negocio, las restricciones reales y el resultado, en tono concreto y verificable.',
        },
      },
    ],
    challenges: [
      {
        en: 'TODO: Write 2-3 sentences in English about the main technical challenge solved in Compendium: the business problem, real constraints and the outcome, in a concrete and verifiable tone.',
        es: 'TODO: Escribir 2-3 frases en español sobre the main technical challenge solved in Compendium: el problema de negocio, las restricciones reales y el resultado, en tono concreto y verificable.',
      },
    ],
    stack: ['Vue 3', 'Nuxt', 'NestJS', 'PostgreSQL', 'Prisma', 'Docker'],
    links: {
      live: 'TODO: https://compendium live URL',
    },
    media: {
      kind: 'video',
      alt: {
        en: 'Compendium demo video showing content editing, permissions and version history',
        es: 'Vídeo demo de Compendium con edición de contenido, permisos e historial de versiones',
      },
    },
  },
  {
    slug: 'gearflow-api',
    title: 'gearflow-api',
    crossedIndex: 1,
    year: 'TODO: year',
    role: {
      en: 'TODO: Role in gearflow-api',
      es: 'TODO: Rol en gearflow-api',
    },
    deployment: 'DEMO',
    repo: 'PUBLIC',
    category: 'BACKEND',
    badges: ['OPEN_SOURCE', 'BACKEND_API'],
    summary: {
      en: 'TODO: Write 2-3 sentences in English about what gearflow-api is and what it demonstrates: the business problem, real constraints and the outcome, in a concrete and verifiable tone.',
      es: 'TODO: Escribir 2-3 frases en español sobre what gearflow-api is and what it demonstrates: el problema de negocio, las restricciones reales y el resultado, en tono concreto y verificable.',
    },
    context: {
      en: 'TODO: Write 2-3 sentences in English about the context and problem behind gearflow-api: the business problem, real constraints and the outcome, in a concrete and verifiable tone.',
      es: 'TODO: Escribir 2-3 frases en español sobre the context and problem behind gearflow-api: el problema de negocio, las restricciones reales y el resultado, en tono concreto y verificable.',
    },
    decisions: [
      {
        title: {
          en: 'TODO: Decision 1 title',
          es: 'TODO: Título de la decisión 1',
        },
        description: {
          en: 'TODO: Write 2-3 sentences in English about architectural decision 1 of gearflow-api and why it was taken over the alternatives: the business problem, real constraints and the outcome, in a concrete and verifiable tone.',
          es: 'TODO: Escribir 2-3 frases en español sobre architectural decision 1 of gearflow-api and why it was taken over the alternatives: el problema de negocio, las restricciones reales y el resultado, en tono concreto y verificable.',
        },
      },
      {
        title: {
          en: 'TODO: Decision 2 title',
          es: 'TODO: Título de la decisión 2',
        },
        description: {
          en: 'TODO: Write 2-3 sentences in English about architectural decision 2 of gearflow-api and why it was taken over the alternatives: the business problem, real constraints and the outcome, in a concrete and verifiable tone.',
          es: 'TODO: Escribir 2-3 frases en español sobre architectural decision 2 of gearflow-api and why it was taken over the alternatives: el problema de negocio, las restricciones reales y el resultado, en tono concreto y verificable.',
        },
      },
      {
        title: {
          en: 'TODO: Decision 3 title',
          es: 'TODO: Título de la decisión 3',
        },
        description: {
          en: 'TODO: Write 2-3 sentences in English about architectural decision 3 of gearflow-api and why it was taken over the alternatives: the business problem, real constraints and the outcome, in a concrete and verifiable tone.',
          es: 'TODO: Escribir 2-3 frases en español sobre architectural decision 3 of gearflow-api and why it was taken over the alternatives: el problema de negocio, las restricciones reales y el resultado, en tono concreto y verificable.',
        },
      },
    ],
    challenges: [
      {
        en: 'TODO: Write 2-3 sentences in English about the main technical challenge solved in gearflow-api: the business problem, real constraints and the outcome, in a concrete and verifiable tone.',
        es: 'TODO: Escribir 2-3 frases en español sobre the main technical challenge solved in gearflow-api: el problema de negocio, las restricciones reales y el resultado, en tono concreto y verificable.',
      },
    ],
    stack: ['NestJS', 'PostgreSQL', 'Prisma', 'Swagger', 'Jest', 'Supertest', 'Docker'],
    links: {
      github: 'TODO: https://github.com/<user>/gearflow-api',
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
    year: 'TODO: year',
    role: {
      en: 'TODO: Role in Hermanos Peláez',
      es: 'TODO: Rol en Hermanos Peláez',
    },
    deployment: 'PRODUCTION',
    repo: 'PUBLIC',
    category: 'FRONTEND',
    badges: ['PRODUCTION', 'CLIENT'],
    summary: {
      en: 'TODO: Write 2-3 sentences in English about what Hermanos Peláez is and what it demonstrates: the business problem, real constraints and the outcome, in a concrete and verifiable tone.',
      es: 'TODO: Escribir 2-3 frases en español sobre what Hermanos Peláez is and what it demonstrates: el problema de negocio, las restricciones reales y el resultado, en tono concreto y verificable.',
    },
    context: {
      en: 'TODO: Write 2-3 sentences in English about the context and problem behind Hermanos Peláez: the business problem, real constraints and the outcome, in a concrete and verifiable tone.',
      es: 'TODO: Escribir 2-3 frases en español sobre the context and problem behind Hermanos Peláez: el problema de negocio, las restricciones reales y el resultado, en tono concreto y verificable.',
    },
    decisions: [
      {
        title: {
          en: 'TODO: Decision 1 title',
          es: 'TODO: Título de la decisión 1',
        },
        description: {
          en: 'TODO: Write 2-3 sentences in English about architectural decision 1 of Hermanos Peláez and why it was taken over the alternatives: the business problem, real constraints and the outcome, in a concrete and verifiable tone.',
          es: 'TODO: Escribir 2-3 frases en español sobre architectural decision 1 of Hermanos Peláez and why it was taken over the alternatives: el problema de negocio, las restricciones reales y el resultado, en tono concreto y verificable.',
        },
      },
      {
        title: {
          en: 'TODO: Decision 2 title',
          es: 'TODO: Título de la decisión 2',
        },
        description: {
          en: 'TODO: Write 2-3 sentences in English about architectural decision 2 of Hermanos Peláez and why it was taken over the alternatives: the business problem, real constraints and the outcome, in a concrete and verifiable tone.',
          es: 'TODO: Escribir 2-3 frases en español sobre architectural decision 2 of Hermanos Peláez and why it was taken over the alternatives: el problema de negocio, las restricciones reales y el resultado, en tono concreto y verificable.',
        },
      },
      {
        title: {
          en: 'TODO: Decision 3 title',
          es: 'TODO: Título de la decisión 3',
        },
        description: {
          en: 'TODO: Write 2-3 sentences in English about architectural decision 3 of Hermanos Peláez and why it was taken over the alternatives: the business problem, real constraints and the outcome, in a concrete and verifiable tone.',
          es: 'TODO: Escribir 2-3 frases en español sobre architectural decision 3 of Hermanos Peláez and why it was taken over the alternatives: el problema de negocio, las restricciones reales y el resultado, en tono concreto y verificable.',
        },
      },
    ],
    challenges: [
      {
        en: 'TODO: Write 2-3 sentences in English about the main technical challenge solved in Hermanos Peláez: the business problem, real constraints and the outcome, in a concrete and verifiable tone.',
        es: 'TODO: Escribir 2-3 frases en español sobre the main technical challenge solved in Hermanos Peláez: el problema de negocio, las restricciones reales y el resultado, en tono concreto y verificable.',
      },
    ],
    stack: ['Vue 3', 'Nuxt', 'TypeScript', 'Tailwind CSS'],
    links: {
      live: 'TODO: https://hnospelaez live URL',
      github: 'TODO: https://github.com/<user>/hnospelaez',
    },
    media: {
      kind: 'image',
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
    year: 'TODO: year',
    role: {
      en: 'TODO: Role in RPG-Adventures',
      es: 'TODO: Rol en RPG-Adventures',
    },
    deployment: 'DEMO',
    repo: 'PUBLIC',
    category: 'FRONTEND',
    badges: ['OPEN_SOURCE', 'SPA'],
    summary: {
      en: 'TODO: Write 2-3 sentences in English about what RPG-Adventures is and what it demonstrates: the business problem, real constraints and the outcome, in a concrete and verifiable tone.',
      es: 'TODO: Escribir 2-3 frases en español sobre what RPG-Adventures is and what it demonstrates: el problema de negocio, las restricciones reales y el resultado, en tono concreto y verificable.',
    },
    context: {
      en: 'TODO: Write 2-3 sentences in English about the context and problem behind RPG-Adventures: the business problem, real constraints and the outcome, in a concrete and verifiable tone.',
      es: 'TODO: Escribir 2-3 frases en español sobre the context and problem behind RPG-Adventures: el problema de negocio, las restricciones reales y el resultado, en tono concreto y verificable.',
    },
    decisions: [
      {
        title: {
          en: 'TODO: Decision 1 title',
          es: 'TODO: Título de la decisión 1',
        },
        description: {
          en: 'TODO: Write 2-3 sentences in English about architectural decision 1 of RPG-Adventures and why it was taken over the alternatives: the business problem, real constraints and the outcome, in a concrete and verifiable tone.',
          es: 'TODO: Escribir 2-3 frases en español sobre architectural decision 1 of RPG-Adventures and why it was taken over the alternatives: el problema de negocio, las restricciones reales y el resultado, en tono concreto y verificable.',
        },
      },
      {
        title: {
          en: 'TODO: Decision 2 title',
          es: 'TODO: Título de la decisión 2',
        },
        description: {
          en: 'TODO: Write 2-3 sentences in English about architectural decision 2 of RPG-Adventures and why it was taken over the alternatives: the business problem, real constraints and the outcome, in a concrete and verifiable tone.',
          es: 'TODO: Escribir 2-3 frases en español sobre architectural decision 2 of RPG-Adventures and why it was taken over the alternatives: el problema de negocio, las restricciones reales y el resultado, en tono concreto y verificable.',
        },
      },
      {
        title: {
          en: 'TODO: Decision 3 title',
          es: 'TODO: Título de la decisión 3',
        },
        description: {
          en: 'TODO: Write 2-3 sentences in English about architectural decision 3 of RPG-Adventures and why it was taken over the alternatives: the business problem, real constraints and the outcome, in a concrete and verifiable tone.',
          es: 'TODO: Escribir 2-3 frases en español sobre architectural decision 3 of RPG-Adventures and why it was taken over the alternatives: el problema de negocio, las restricciones reales y el resultado, en tono concreto y verificable.',
        },
      },
    ],
    challenges: [
      {
        en: 'TODO: Write 2-3 sentences in English about the main technical challenge solved in RPG-Adventures: the business problem, real constraints and the outcome, in a concrete and verifiable tone.',
        es: 'TODO: Escribir 2-3 frases en español sobre the main technical challenge solved in RPG-Adventures: el problema de negocio, las restricciones reales y el resultado, en tono concreto y verificable.',
      },
    ],
    stack: ['Vue 3', 'TypeScript', 'Vite'],
    links: {
      live: 'TODO: https://rpg-adventures live demo URL',
      github: 'TODO: https://github.com/<user>/rpg-adventures',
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
