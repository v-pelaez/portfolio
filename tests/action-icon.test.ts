import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'
import ActionIcon, { type ActionKind } from '../app/components/home/ActionIcon.vue'

// Record obliga a listar aquí cualquier kind nuevo (typecheck); el nombre Lucide fija el símbolo de cada acción (PF-D125)
const symbols: Record<ActionKind, string> = {
  go: 'arrow-right',
  reach: 'arrow-up-right',
  download: 'arrow-down-to-line',
  back: 'arrow-left',
  copy: 'copy',
  copied: 'check',
}

describe('ActionIcon', () => {
  it.each(Object.entries(symbols) as [ActionKind, string][])('%s renderiza el SVG de %s', async (kind, symbol) => {
    const html = await renderToString(createSSRApp(ActionIcon, { kind }))
    const svg = html.match(/^<svg[^>]*>/)?.[0] ?? ''
    expect(svg).toContain('stroke-width="2.5"')
    expect(svg).toContain('stroke-linecap="butt"')
    expect(svg).toContain('stroke-linejoin="miter"')
    expect(svg).toContain('aria-hidden="true"')
    const classes = svg.match(/class="([^"]*)"/)?.[1]?.split(' ') ?? []
    expect(classes).toContain(`lucide-${symbol}`)
    expect(classes).toContain('text-hot')
    expect(html).toMatch(/<(path|rect)\b/)
  })
})
