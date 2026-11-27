// Saneado del CV de my-cv y detección de datos personales.
// Lo comparten scripts/build-cv.mjs (sanea el HTML y aborta si queda algo) y tests/cv-pdf.test.ts
// (comprueba el texto de los PDF), para que los dos usen exactamente los mismos patrones.
// Los informes solo dicen el TIPO de fuga y cuántas hay, nunca el valor: así un fallo no
// acaba imprimiendo el teléfono o el email en la terminal ni en los logs de CI.

export const ALLOWED_EMAIL = 'contact@vpelaez.com'

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g
// Teléfonos: prefijo internacional (+34 …) o una tira de 9 o más cifras con separadores sueltos
// (una sola expresión con alternativas, para que un mismo número no cuente dos veces)
const PHONE = /\+\d{1,3}(?:[\s.-]?\d{2,3}){2,}|\d(?:[\s.-]?\d){8,}|tel:/gi

// Texto visible de un HTML: sin <style>, <script>, comentarios ni etiquetas
export function visibleText(html) {
  return html
    .replace(/<(style|script)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()
}

// Devuelve [{ kind, count }] con cada tipo de dato personal encontrado en `text`
export function findLeaks(text) {
  const leaks = []
  const phones = text.match(PHONE)?.length ?? 0
  if (phones) leaks.push({ kind: 'phone', count: phones })
  const emails = (text.match(EMAIL) ?? []).filter((e) => e.toLowerCase() !== ALLOWED_EMAIL).length
  if (emails) leaks.push({ kind: 'email', count: emails })
  return leaks
}

// Fugas en un HTML: el texto visible y, además, el marcado entero para emails y enlaces tel:
// (un href="mailto:…" o "tel:…" no se ve pero viajaría dentro del PDF como enlace)
export function findHtmlLeaks(html) {
  const leaks = findLeaks(visibleText(html))
  const hiddenEmails = (html.match(EMAIL) ?? []).filter((e) => e.toLowerCase() !== ALLOWED_EMAIL).length
  if (hiddenEmails && !leaks.some((l) => l.kind === 'email')) leaks.push({ kind: 'email (markup)', count: hiddenEmails })
  if (/tel:/i.test(html) && !leaks.some((l) => l.kind === 'phone')) leaks.push({ kind: 'phone (markup)', count: 1 })
  if (/print-toolbar|window\.print\(|Exportar PDF/i.test(html)) leaks.push({ kind: 'export bar', count: 1 })
  return leaks
}

const hasPhone = (text) => new RegExp(PHONE.source, 'i').test(text)

export function sanitizeCv(html) {
  return (
    html
      // Cada bloque se quita con el espacio que lo PRECEDE, para no descuadrar la indentación del siguiente
      // Barra «Exportar PDF»: su comentario, el bloque con las instrucciones de impresión y su CSS
      .replace(/\s*<!--[^>]*?exportar a PDF[^>]*?-->/gi, '')
      .replace(/\s*<div class="print-toolbar"[\s\S]*?<\/div>/g, '')
      .replace(/\s*\/\*[^*]*?solo visible en pantalla \*\//g, '')
      .replace(/\s*\.print-(?:toolbar|button)[^{]*\{[^}]*\}/g, '')
      // Teléfono: fuera el elemento de contacto que lo contiene (icono incluido)…
      .replace(/\s*<li\b[^>]*>[\s\S]*?<\/li>/g, (li) => (/tel:/i.test(li) || hasPhone(visibleText(li)) ? '' : li))
      // …y cualquier otro número suelto en el texto visible (no toca atributos como el `d` de los SVG)
      .replace(/>([^<]*)</g, (_, text) => `>${text.replace(PHONE, '')}<`)
      // Cualquier email, también en href="mailto:…", pasa a ser el de contacto público
      .replace(EMAIL, ALLOWED_EMAIL)
  )
}
