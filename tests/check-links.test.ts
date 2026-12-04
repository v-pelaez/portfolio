import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
// @ts-expect-error script .mjs sin tipos
import { readSiteUrl, run } from '../scripts/check-links.mjs'

function fixture(content: string) {
  const file = join(mkdtempSync(join(tmpdir(), 'links-')), 'f.ts')
  writeFileSync(file, content)
  return file
}
const reply = (status: number) => vi.fn(async () => ({ status }))

describe('check-links', () => {
  it('passes when every link returns 200', async () => {
    const f = fixture(`export const a = { live: 'https://good.dev/x', mail: 'mailto:a@b.dev' }`)
    const fetch = reply(200)
    expect(await run([f], { fetch, log: () => {} })).toBe(0)
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('fails on 404 and tries GET after HEAD', async () => {
    const f = fixture(`export const a = 'https://gone.dev/x'`)
    const fetch = reply(404)
    expect(await run([f], { fetch, log: () => {} })).toBe(1)
    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('passes when HEAD fails but GET returns 200', async () => {
    const f = fixture(`export const a = 'https://nohead.dev/x'`)
    const fetch = vi.fn(async (_u: string, o: { method: string }) => ({
      status: o.method === 'HEAD' ? 405 : 200,
    }))
    expect(await run([f], { fetch, log: () => {} })).toBe(0)
  })

  it('fails on placeholders without calling the network', async () => {
    const fetch = reply(200)
    expect(await run([fixture(`x: 'TODO: fill'`)], { fetch, log: () => {} })).toBe(1)
    expect(await run([fixture(`url: 'https://example.com'`)], { fetch, log: () => {} })).toBe(1)
    expect(fetch).not.toHaveBeenCalled()
  })

  describe.each([429, 999])('status %i', (status) => {
    it.each(['https://linkedin.com/in/x/', 'https://www.linkedin.com/in/x/'])(
      'is tolerated from %s',
      async (url) => {
        expect(await run([fixture(`a: '${url}'`)], { fetch: reply(status), log: () => {} })).toBe(0)
      },
    )

    it.each(['https://other.dev/x', 'https://linkedin.com.evil.dev/x'])(
      'fails from %s',
      async (url) => {
        expect(await run([fixture(`a: '${url}'`)], { fetch: reply(status), log: () => {} })).toBe(1)
      },
    )
  })

  it('never requests URLs under the origin of site.url', async () => {
    const f = fixture(
      `a: 'https://own.dev'\nb: 'https://own.dev/og.png'\nc: 'https://own.dev.evil.com/x'`,
    )
    const fetch = reply(200)
    expect(await run([f], { fetch, log: () => {}, siteUrl: 'https://own.dev' })).toBe(0)
    expect(fetch.mock.calls.map((c: unknown[]) => c[0])).toEqual(['https://own.dev.evil.com/x'])
  })

  it('reads site.url from the config file by default', async () => {
    expect(readSiteUrl(fixture(`export const site = {\n  url: 'https://own.dev',\n}`))).toBe(
      'https://own.dev',
    )
    const fetch = reply(200)
    expect(await run([fixture(`a: '${readSiteUrl()}/x'`)], { fetch, log: () => {} })).toBe(0)
    expect(fetch).not.toHaveBeenCalled()
  })
})
