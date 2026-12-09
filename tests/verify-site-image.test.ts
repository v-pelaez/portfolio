import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
// @ts-expect-error script .mjs sin tipos
import { checkEntries, parseTar, readLayers, run } from '../scripts/verify-site-image.mjs'
import { makeDockerSave, makeTar } from './helpers/make-tar'
import type { TarEntry } from './helpers/make-tar'

const SHA = 'a'.repeat(40)
const OTHER = 'b'.repeat(40)
const version = (commit: string) => JSON.stringify({ commit })

// La imagen buena: solo /site/, con version.json
const good: TarEntry[] = [
  { name: 'site/' },
  { name: 'site/index.html', content: '<html></html>' },
  { name: 'site/_nuxt/', type: '5' },
  { name: 'site/_nuxt/app.js', content: 'x' },
  { name: 'site/.gitignore', content: 'ok' },
  { name: 'site/version.json', content: version(SHA) },
]

const problemsOf = (entries: TarEntry[], commit = SHA): string[] =>
  checkEntries(parseTar(makeTar(entries)), commit)

describe('verify-site-image: checks on a file listing', () => {
  it('passes on a good image', () => {
    expect(problemsOf(good)).toEqual([])
  })

  it('fails on a symlink', () => {
    const problems = problemsOf([...good, { name: 'site/link', type: '2', linkname: '/etc/passwd' }])
    expect(problems).toHaveLength(1)
    expect(problems[0]).toMatch(/symlink: site\/link -> \/etc\/passwd/)
  })

  it('fails on a hard link', () => {
    const problems = problemsOf([...good, { name: 'site/copy', type: '1', linkname: 'site/index.html' }])
    expect(problems.join()).toMatch(/hard link: site\/copy/)
  })

  it('fails on a device or a fifo', () => {
    expect(problemsOf([...good, { name: 'site/null', type: '3' }]).join()).toMatch(/character device/)
    expect(problemsOf([...good, { name: 'site/pipe', type: '6' }]).join()).toMatch(/fifo/)
  })

  it('fails on .env files, at any depth', () => {
    for (const name of ['site/.env', 'site/.env.production', 'site/a/b/.env.local', 'site/.envrc']) {
      expect(problemsOf([...good, { name, content: 'SECRET=1' }]).join(), name).toMatch(/\.env file/)
    }
  })

  it('does not fail on files that merely contain "env" in the name', () => {
    expect(problemsOf([...good, { name: 'site/environment.html' }, { name: 'site/a.env' }])).toEqual([])
  })

  it('fails on a .git directory or file, but not on .gitignore or .gitattributes', () => {
    expect(problemsOf([...good, { name: 'site/.git/', type: '5' }]).join()).toMatch(/\.git in the image/)
    expect(problemsOf([...good, { name: 'site/.git/config' }]).join()).toMatch(/\.git in the image/)
    expect(problemsOf([...good, { name: 'site/sub/.git', content: 'gitdir: x' }]).join()).toMatch(/\.git in/)
    expect(problemsOf([...good, { name: 'site/.gitattributes' }])).toEqual([])
  })

  it('fails on anything outside /site/', () => {
    for (const name of ['etc/passwd', 'app/index.html', 'sitemap.xml', 'site2/index.html', '.dockerenv', 'bin/sh']) {
      expect(problemsOf([...good, { name }]).join(), name).toMatch(/outside \/site\//)
    }
  })

  it('fails on absolute and ".." paths and on whiteout marks', () => {
    expect(problemsOf([...good, { name: '/site/x.html' }])).toEqual([])
    expect(problemsOf([...good, { name: 'site/../etc/x' }]).join()).toMatch(/"\.\."/)
    expect(problemsOf([...good, { name: 'site/.wh.index.html' }]).join()).toMatch(/whiteout/)
  })

  it('accepts a leading ./ on the names', () => {
    expect(problemsOf([{ name: './', type: '5' }, ...good.map((e) => ({ ...e, name: `./${e.name}` }))])).toEqual([])
  })

  it('fails when version.json is missing', () => {
    expect(problemsOf(good.filter((e) => e.name !== 'site/version.json')).join()).toMatch(/is missing/)
  })

  it('fails when version.json is not at the site root', () => {
    const moved = good.map((e) => (e.name === 'site/version.json' ? { ...e, name: 'site/sub/version.json' } : e))
    expect(problemsOf(moved).join()).toMatch(/is missing/)
  })

  it('fails when version.json holds another commit', () => {
    const wrong = good.map((e) => (e.name === 'site/version.json' ? { ...e, content: version(OTHER) } : e))
    expect(problemsOf(wrong).join()).toMatch(/expected a{40}/)
  })

  it('fails when version.json is not JSON, or has other keys', () => {
    const set = (content: string) => good.map((e) => (e.name === 'site/version.json' ? { ...e, content } : e))
    expect(problemsOf(set('{nope')).join()).toMatch(/not valid JSON/)
    expect(problemsOf(set(JSON.stringify({ commit: SHA, extra: 1 }))).join()).toMatch(/only the key "commit"/)
    expect(problemsOf(set('null')).join()).toMatch(/only the key "commit"/)
  })

  it('fails when version.json is a symlink', () => {
    const link = good.map((e) => (e.name === 'site/version.json' ? { name: e.name, type: '2', linkname: 'x' } : e))
    const problems = problemsOf(link).join()
    expect(problems).toMatch(/symlink/)
    expect(problems).toMatch(/is missing/)
  })

  it('rejects an expected commit that is not a full sha', () => {
    expect(problemsOf(good, 'abc123').join()).toMatch(/not a 40-character sha/)
  })

  it('reads long names written in a PAX header', () => {
    const long = `site/${'d'.repeat(60)}/${'e'.repeat(60)}/.env`
    const problems = problemsOf([...good, { name: long, pax: true }])
    expect(problems.join()).toContain(long)
  })
})

describe('verify-site-image: docker save archives', () => {
  const layer = makeTar(good)
  const scenario = (name: string, save: Buffer) => {
    const file = join(mkdtempSync(join(tmpdir(), 'image-')), `${name}.tar`)
    writeFileSync(file, save)
    return file
  }
  const quiet = () => {}

  it.each([
    ['legacy', false],
    ['legacy', true],
    ['oci', false],
    ['oci', true],
  ] as const)('passes on a good image (%s format, gzip %s)', (format, gzip) => {
    const file = scenario('good', makeDockerSave([layer], { format, gzip }))
    expect(run([file, SHA], quiet)).toBe(0)
    expect(readLayers(readFileSync(file))).toHaveLength(1)
  })

  it.each(['legacy', 'oci'] as const)('fails on a bad layer (%s format)', (format) => {
    const bad = makeTar([...good, { name: 'site/link', type: '2', linkname: 'x' }, { name: 'site/.env' }])
    const logs: string[] = []
    const file = scenario('bad', makeDockerSave([bad], { format }))
    expect(run([file, SHA], (m: string) => logs.push(m))).toBe(1)
    expect(logs.join('\n')).toMatch(/symlink/)
    expect(logs.join('\n')).toMatch(/\.env file/)
  })

  it('checks every layer, not only the last one', () => {
    const extra = makeTar([{ name: 'secrets/key.pem', content: 'k' }])
    const file = scenario('two', makeDockerSave([extra, layer]))
    expect(run([file, SHA], quiet)).toBe(1)
  })

  it('fails on the wrong commit', () => {
    expect(run([scenario('commit', makeDockerSave([layer])), OTHER], quiet)).toBe(1)
  })

  it('fails on an archive that cannot be read, a missing file and missing arguments', () => {
    const logs: string[] = []
    expect(run([scenario('junk', Buffer.from('not a tar'.repeat(100))), SHA], (m: string) => logs.push(m))).toBe(1)
    expect(run([join(tmpdir(), 'does-not-exist.tar'), SHA], quiet)).toBe(1)
    expect(run([], quiet)).toBe(1)
    expect(logs.join()).toMatch(/cannot read the image/)
  })

  it('fails on an image with no layers (a FROM scratch with nothing in it)', () => {
    expect(run([scenario('empty', makeDockerSave([])), SHA], quiet)).toBe(1)
  })
})
