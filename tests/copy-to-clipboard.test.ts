import { describe, expect, it, vi } from 'vitest'
import { copyText } from '../app/composables/useCopyToClipboard'

describe('copyText', () => {
  it('copies through the Clipboard API', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    expect(await copyText({ clipboard: { writeText } }, 'a@b.c')).toBe('copied')
    expect(writeText).toHaveBeenCalledWith('a@b.c')
  })

  it('reports unsupported when the API is absent', async () => {
    expect(await copyText({}, 'a@b.c')).toBe('unsupported')
    expect(await copyText(undefined, 'a@b.c')).toBe('unsupported')
  })

  it('reports rejected instead of throwing', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('denied'))
    expect(await copyText({ clipboard: { writeText } }, 'a@b.c')).toBe('rejected')
  })
})
