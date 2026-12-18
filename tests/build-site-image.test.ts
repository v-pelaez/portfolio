import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

// Only the argument checks and the missing-tools message: a real build needs skopeo and
// tar, which are checked in CI. Skipped where bash is not available.
const commit = '0123456789abcdef0123456789abcdef01234567'
const script = join(process.cwd(), 'scripts', 'build-site-image.sh').replaceAll('\\', '/')
const probe = spawnSync('bash', ['-c', 'command -v skopeo'], { encoding: 'utf8' })
const canRun = spawnSync('bash', ['-c', 'test -f "$1"', '_', script]).status === 0
// On a machine that has skopeo installed there is no "missing tool" to see
const hasSkopeo = probe.status === 0

describe.skipIf(!canRun)('build-site-image.sh', () => {
  let dir: string

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'build-site-image-'))
    mkdirSync(join(dir, 'context', 'site'), { recursive: true })
  })
  afterAll(() => {
    rmSync(dir, { recursive: true, force: true })
  })

  const run = (args: string[]) =>
    spawnSync('bash', [script, ...args], { cwd: dir, encoding: 'utf8' })

  it('needs three arguments', () => {
    const result = run(['context'])
    expect(result.status).toBe(2)
    expect(result.stderr).toContain('Usage')
  })

  it('rejects a commit that is not a full sha', () => {
    const result = run(['context', 'abc123', 'out'])
    expect(result.status).toBe(2)
    expect(result.stderr).toContain('40-character')
  })

  it('rejects a context without a site folder', () => {
    const result = run(['missing', commit, 'out'])
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('no site/ folder')
  })

  // The arguments are valid here, so this only fails on the tool check
  it.skipIf(hasSkopeo)('says which tool is missing, after the arguments are checked', () => {
    const result = run(['context', commit, 'out'])
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('skopeo is not installed')
  })
})

// This repository is public, so the Forgejo files must not name the private server: its
// host, SSH port, drop-off user and host key are Forgejo Actions variables (see
// .forgejo/README.md). The checks below look for the shape of such values, not for the
// values themselves, so the test does not leak what it guards.
const forgejoDir = join(process.cwd(), '.forgejo')

function listFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    return entry.isDirectory() ? listFiles(path) : [path]
  })
}

// Lines of every `run:` script: the inline value, or the indented block below `run: |`
function runBlocks(text: string): string[] {
  const lines = text.split(/\r?\n/)
  const blocks: string[] = []
  for (let i = 0; i < lines.length; i++) {
    const match = /^(\s*)(?:- )?run:\s*(.*)$/.exec(lines[i]!)
    if (!match) continue
    const keyIndent = match[1]!.length + (lines[i]!.trimStart().startsWith('- ') ? 2 : 0)
    const inline = match[2]!.trim()
    if (inline && !/^[|>][-+]?$/.test(inline)) {
      blocks.push(inline)
      continue
    }
    const body: string[] = []
    for (let j = i + 1; j < lines.length; j++) {
      const line = lines[j]!
      if (line.trim() === '') {
        body.push(line)
        continue
      }
      if (line.length - line.trimStart().length <= keyIndent) break
      body.push(line)
    }
    blocks.push(body.join('\n'))
  }
  return blocks
}

const forbidden: Array<[string, RegExp]> = [
  ['a redaction marker', /REDACTED/i],
  ['an internal (.home.) domain', /\.home\./i],
  ['an SSH public key', /\b(?:ssh-(?:ed25519|rsa|dss)|ecdsa-sha2-nistp\d+)\s+AAAA/],
  ['base64 key material', /AAAA[A-Za-z0-9+/]{20,}/],
  ['a known_hosts [host]:port entry', /\[[A-Za-z0-9.-]+\]:\d+/],
  ['a literal SSH port option', /(?:\s-[Pp]\s*|\bPort[ =]+)\d+/],
  ['a literal user@host target', /\b[a-z_][a-z0-9_-]*@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+\b/],
]

describe('.forgejo files keep the private server out of the repository', () => {
  const files = listFiles(forgejoDir)

  it('finds the workflows and the README', () => {
    const names = files.map((file) => relative(forgejoDir, file).replaceAll('\\', '/'))
    expect(names).toEqual(
      expect.arrayContaining([
        'README.md',
        'workflows/ci.yml',
        'workflows/deploy.yml',
        'workflows/publish-image.yml',
      ]),
    )
  })

  it.each(files.map((file) => [relative(process.cwd(), file).replaceAll('\\', '/'), file]))(
    '%s names no private host, port, user or key',
    (_name, file) => {
      const text = readFileSync(file, 'utf8')
      for (const [what, pattern] of forbidden) {
        expect(pattern.test(text), `contains ${what}`).toBe(false)
      }
    },
  )

  it.each(
    files
      .filter((file) => file.endsWith('.yml'))
      .map((file) => [relative(process.cwd(), file).replaceAll('\\', '/'), file]),
  )('%s pastes no ${{ ... }} into a run: script', (_name, file) => {
    const blocks = runBlocks(readFileSync(file, 'utf8'))
    expect(blocks.length).toBeGreaterThan(0)
    for (const block of blocks) expect(block).not.toContain('${{')
  })

  it('reads the server settings from Forgejo variables', () => {
    const deploy = readFileSync(join(forgejoDir, 'workflows', 'deploy.yml'), 'utf8')
    for (const name of ['REGISTRY_HOST', 'VPS_HOST', 'VPS_PORT', 'DROPOFF_USER', 'VPS_HOST_KEY']) {
      expect(deploy).toContain(`${name}: \${{ vars.${name} }}`)
    }
    const publish = readFileSync(join(forgejoDir, 'workflows', 'publish-image.yml'), 'utf8')
    expect(publish).toContain('REGISTRY_HOST: ${{ vars.REGISTRY_HOST }}')
  })

  it('pins every action in the workflows to a full commit SHA', () => {
    for (const name of ['ci.yml', 'publish-image.yml', 'deploy.yml']) {
      const text = readFileSync(join(forgejoDir, 'workflows', name), 'utf8')
      for (const [, ref] of text.matchAll(/^\s*(?:-\s+)?uses:\s*(\S+)/gm)) {
        expect(ref, `${name}: ${ref}`).toMatch(/@[0-9a-f]{40}$/)
      }
    }
  })

  it('uses the Forgejo-patched artifact actions, not the upstream release commits', () => {
    const publish = readFileSync(join(forgejoDir, 'workflows', 'publish-image.yml'), 'utf8')
    expect(publish).toContain('forgejo/upload-artifact@16871d9e8cfcf27ff31822cac382bbb5450f1e1e')
    expect(publish).toContain('forgejo/download-artifact@d8d0a99033603453ad2255e58720b460a0555e1e')
  })

  it('the run: parser sees a pasted expression and the patterns see a key', () => {
    const sample = ['steps:', '  - run: |', '      echo ${{ secrets.X }}', '  - name: next'].join('\n')
    expect(runBlocks(sample).join('\n')).toContain('${{')
    expect(runBlocks('  - run: echo ok').join('')).toBe('echo ok')
    const key = `ssh-ed25519 ${'AAAA'.padEnd(68, 'b')}`
    expect(forbidden.some(([, pattern]) => pattern.test(key))).toBe(true)
    expect(forbidden.some(([, pattern]) => pattern.test('sftp -P 2222 user@host.example'))).toBe(true)
  })
})
