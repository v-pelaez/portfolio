import type { LocaleCode, LocalizedText } from '../types/portfolio'

// Trayectoria del bloque About (PF-96, reescrita en PF-115 con PF-D100).
// Fechas confirmadas por el owner: prácticas feb–abr 2026, bootcamp de finales de abril a junio de 2026.
// Reglas: duraciones exactas, sin nombrar al cliente, «co-coordinación» (nunca «colíder»).
// Appian solo vive aquí (Formación) y en la línea secundaria de FOCUS (focus.also): no añadirlo al stack de los proyectos, a las columnas de FOCUS ni al kicker.

// Fecha ISO parcial: 'YYYY' o 'YYYY-MM'; es también el valor de <time datetime>
export type PartialDate = `${number}` | `${number}-${number}`

export interface ExperienceRole {
  readonly id: string
  readonly title: LocalizedText
  readonly start: PartialDate
  // Sin `end`: la etapa se muestra con una sola fecha
  readonly end?: PartialDate
  readonly note?: LocalizedText
  readonly points?: readonly LocalizedText[]
}

export interface ExperienceOrg {
  readonly org: string
  readonly place: LocalizedText
  readonly roles: readonly ExperienceRole[]
}

export interface EducationEntry {
  readonly id: string
  readonly title: LocalizedText
  readonly school: string
  readonly start: PartialDate
  readonly end: PartialDate
  readonly note?: LocalizedText
  readonly points?: readonly LocalizedText[]
  readonly averageGrade?: LocalizedText
  readonly finalProject?: {
    readonly slug: string
    readonly name: string
    readonly grade: LocalizedText
  }
}

export const experience: readonly ExperienceOrg[] = [
  {
    org: 'Stemdo',
    place: { en: 'Huelva (hybrid)', es: 'Huelva (híbrido)' },
    roles: [
      {
        id: 'stemdo-internship',
        title: { en: 'Full-Stack Developer (internship)', es: 'Full-Stack Developer (prácticas)' },
        start: '2026-02',
        end: '2026-04',
        note: {
          en: 'Second-year dual vocational training internship.',
          es: 'Prácticas de segundo curso de FP Dual.',
        },
        points: [
          {
            en: "Co-coordinated a **team of 7** (2 front-end, 3 back-end and 2 operations, that is, deployment and infrastructure) with Scrum, *t-shirt sizing* and Trello: task allocation, tracking, unblocking and the team's technical decisions, while also coding on the front end.",
            es: 'Co-coordinación de un **equipo de 7 personas** (2 de frontend, 3 de backend y 2 de operaciones, es decir, despliegue e infraestructura) con Scrum, estimación por tallas y Trello: reparto de tareas, seguimiento, desbloqueo y decisiones técnicas del equipo, a la vez que programaba en frontend.',
          },
          {
            en: '**Weekly updates tailored to each audience** (Human Resources, technical profiles) and validation of deliverables with the manager and with the company itself, which acted as our client.',
            es: '**Weeklies adaptadas a cada público** (Recursos Humanos, perfiles técnicos) y validación de entregables con el manager y con la propia empresa, que actuaba como nuestro cliente.',
          },
          {
            en: 'Development of the internal peer-to-peer training platform: front end with **Vue, TypeScript and Tailwind CSS**, and collaboration on the back end (NestJS and PostgreSQL) and the infrastructure (Docker).',
            es: 'Desarrollo de la plataforma interna de formación entre iguales: frontend con **Vue, TypeScript y Tailwind CSS**, y colaboración en el backend (NestJS y PostgreSQL) y en la infraestructura (Docker).',
          },
          {
            en: 'When I moved on to the bootcamp, we **handed the project over**, with its documentation, to the incoming team.',
            es: 'Al pasar al bootcamp, **hicimos el traspaso del proyecto**, con su documentación, al siguiente equipo.',
          },
        ],
      },
    ],
  },
]

export const education: readonly EducationEntry[] = [
  {
    id: 'daw',
    title: {
      en: 'Higher Vocational Diploma in Web Application Development (DAW)',
      es: 'Ciclo formativo de grado superior en Desarrollo de Aplicaciones Web (DAW)',
    },
    school: 'IES San Sebastián',
    start: '2024-09',
    end: '2026',
    points: [
      {
        en: 'Dual training at Stemdo (Feb–Mar 2025), in a consulting environment after an **entrance interview**: web architecture fundamentals, relational databases, Git and teamwork.',
        es: 'Formación dual en Stemdo (feb.–mar. 2025), en un entorno de consultoría y tras una **entrevista de acceso**: fundamentos de arquitectura web, bases de datos relacionales, Git y trabajo en equipo.',
      },
    ],
    averageGrade: { en: '9 out of 10', es: '9 sobre 10' },
    finalProject: {
      slug: 'compendium',
      name: 'Compendium',
      grade: { en: '9.9 out of 10', es: '9,9 sobre 10' },
    },
  },
  {
    id: 'appian-bootcamp',
    title: {
      en: 'Appian Bootcamp, company-sponsored',
      es: 'Bootcamp Appian becado por la empresa',
    },
    school: 'Stemdo',
    start: '2026-04',
    end: '2026-06',
    note: {
      en: 'Appian is a *low-code* platform, that is, visual programming.',
      es: 'Appian es una plataforma *low-code*, de programación visual.',
    },
    points: [
      {
        en: 'I passed both phases, the initial and the advanced, including a **selective cut** halfway through the programme.',
        es: 'Superé las dos fases, la inicial y la avanzada, incluido un **corte selectivo** a mitad del programa.',
      },
      {
        en: 'I **coordinated the group project**.',
        es: '**Coordiné el proyecto grupal**.',
      },
      {
        en: 'The individual project, corporate and for real use, closed the advanced phase: a warehouse, inventory and order system whose logistics core I later rewrote in [gearflow-api](/projects/gearflow-api).',
        es: 'El proyecto individual, corporativo y de uso real, cerró la fase avanzada: un sistema de almacenes, inventario y pedidos, cuyo núcleo logístico reescribí después en [gearflow-api](/projects/gearflow-api).',
      },
    ],
  },
]

// Meses abreviados fijos (no Intl): el texto es idéntico en Node y en el navegador, sin desajustes de hidratación
const MONTHS: Record<LocaleCode, readonly string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  es: [
    'ene.',
    'feb.',
    'mar.',
    'abr.',
    'may.',
    'jun.',
    'jul.',
    'ago.',
    'sep.',
    'oct.',
    'nov.',
    'dic.',
  ],
}

export function formatPartialDate(date: PartialDate, locale: LocaleCode): string {
  const [year, month] = date.split('-')
  if (!month) return year!
  const name = MONTHS[locale][Number(month) - 1]
  if (!name) throw new Error(`Invalid month in "${date}"`)
  return `${name} ${year}`
}
