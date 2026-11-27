import type { LocaleCode, LocalizedText } from '../types/portfolio'

// Trayectoria del bloque About (PF-96). Fechas y roles copiados de my-cv (fullstack v3); el bootcamp, de PF-D90.
// Reglas: duraciones exactas, sin nombrar al cliente, «co-coordinación» (nunca «colíder»).
// Appian solo vive aquí: no añadirlo al stack, a FOCUS ni al kicker.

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
  readonly averageGrade: LocalizedText
  readonly finalProject: { readonly slug: string; readonly name: string; readonly grade: LocalizedText }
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
        end: '2026-05',
        points: [
          {
            en: 'Co-coordinated a team of 7 (2 front-end, 3 back-end, 2 DevOps) with Scrum and t-shirt sizing: task allocation, tracking, unblocking and weeklies tailored to each audience (HR, technical).',
            es: 'Co-coordinación de un equipo de 7 (2 front, 3 back, 2 DevOps) con Scrum y estimación por tallas: reparto de tareas, seguimiento, resolución de bloqueos y weeklies adaptadas a cada público (RR. HH., técnicos).',
          },
          {
            en: 'Front-end development of the internal peer-to-peer training platform: Vue, TypeScript and Tailwind, with NestJS, PostgreSQL and Docker.',
            es: 'Desarrollo frontend de la plataforma interna de formación entre iguales: Vue, TypeScript y Tailwind, con NestJS, PostgreSQL y Docker.',
          },
          {
            en: 'Point of contact with the manager and the client to validate deliverables.',
            es: 'Interlocución con manager y cliente para validar entregables.',
          },
          {
            en: 'We handed the project over to the next intern team.',
            es: 'Hicimos el traspaso del proyecto al siguiente equipo de becarios.',
          },
        ],
      },
      {
        id: 'appian-bootcamp',
        title: { en: 'Appian Bootcamp, company-sponsored', es: 'Bootcamp Appian becado por la empresa' },
        start: '2026',
        note: { en: '8 weeks: I completed both phases.', es: '8 semanas: completé las dos fases.' },
      },
      {
        id: 'stemdo-rookie',
        title: { en: 'Rookie Full-Stack (dual training)', es: 'Rookie Full-Stack (formación dual)' },
        start: '2025-02',
        end: '2025-03',
      },
    ],
  },
]

export const education: readonly EducationEntry[] = [
  {
    id: 'daw',
    title: {
      en: 'Higher Vocational Diploma in Web Application Development (CFGS DAW)',
      es: 'CFGS Desarrollo de Aplicaciones Web',
    },
    school: 'IES San Sebastián',
    start: '2024',
    end: '2026',
    averageGrade: { en: '9', es: '9' },
    finalProject: { slug: 'compendium', name: 'Compendium', grade: { en: '9.9', es: '9,9' } },
  },
]

// Meses abreviados fijos (no Intl): el texto es idéntico en Node y en el navegador, sin desajustes de hidratación
const MONTHS: Record<LocaleCode, readonly string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  es: ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sep.', 'oct.', 'nov.', 'dic.'],
}

export function formatPartialDate(date: PartialDate, locale: LocaleCode): string {
  const [year, month] = date.split('-')
  if (!month) return year!
  const name = MONTHS[locale][Number(month) - 1]
  if (!name) throw new Error(`Invalid month in "${date}"`)
  return `${name} ${year}`
}
