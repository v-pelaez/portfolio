import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'
import ProjectMeta from '../app/components/project/ProjectMeta.vue'

describe('ProjectMeta', () => {
  it('centra la etiqueta en vertical con su texto desde sm y no cambia en móvil', async () => {
    const items = [{ label: 'Role', value: 'A very long role '.repeat(12) }]
    const html = await renderToString(createSSRApp(ProjectMeta, { items }))
    const row = html.match(/<div class="([^"]*)"/)?.[1].split(' ') ?? []
    expect(row).toContain('sm:items-center')
    // sin variante base: en móvil la etiqueta sigue encima del texto
    expect(row).not.toContain('items-center')
    expect(row).toContain('sm:grid-cols-[8em_1fr]')
  })
})
