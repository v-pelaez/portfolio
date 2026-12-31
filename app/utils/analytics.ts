import type { LocaleCode } from '../types/portfolio'

// Eventos de interés que se envían a Umami además de las páginas vistas. Sin datos personales.
export type AnalyticsEvent =
  | { name: 'cv-download'; data: { language: LocaleCode } }
  | { name: 'contact-email'; data: { method: 'link' | 'copy' } }
  | { name: 'contact-linkedin' | 'contact-github'; data?: undefined }
  | { name: 'project-demo' | 'project-github' | 'project-api-docs'; data: { project: string } }

declare global {
  interface Window {
    umami?: { track: (name: string, data?: Record<string, string>) => unknown }
  }
}

// Se llama desde código y no con los atributos de evento de Umami: con ellos el rastreador cancela el clic y navega él
// en los enlaces de la misma pestaña, lo que rompe la descarga del CV.
// Sin rastreador (dev, bloqueado, SSR) no hace nada, y ningún fallo suyo llega a quien llama.
export function track({ name, data }: AnalyticsEvent): void {
  try {
    if (typeof window === 'undefined') return
    Promise.resolve(window.umami?.track(name, data)).catch(() => {})
  } catch {
    // Medir nunca puede romper un enlace o un botón
  }
}
