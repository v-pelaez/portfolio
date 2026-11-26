import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'
import ProjectImage from '../app/components/project/ProjectImage.vue'
import ProjectVideo from '../app/components/project/ProjectVideo.vue'
import { projects } from '../app/data/projects'
import { errorLocaleFromPath } from '../app/utils/errorLocale'
import { imageSources } from '../app/utils/projectMedia'
import { getProject, nextProject } from '../app/utils/projects'

const render = (component: object, props: Record<string, unknown>) =>
  renderToString(createSSRApp(component, props))

const locales = ['en', 'es']

describe('ProjectVideo', () => {
  it('renders a lazy video with poster, MP4 and WebM sources', async () => {
    const html = await render(ProjectVideo, {
      src: '/media/demo.mp4',
      srcWebm: '/media/demo.webm',
      poster: { src: '/media/poster.jpg', width: 1280, height: 720 },
      label: 'Demo',
      pendingLabel: 'Pending',
    })
    expect(html).toContain('<video')
    expect(html).toContain('id="demo"')
    expect(html).toContain('controls')
    expect(html).toContain('playsinline')
    expect(html).toContain('preload="none"')
    expect(html).toContain('poster="/media/poster.jpg"')
    expect(html).toContain('src="/media/demo.webm"')
    expect(html).toContain('src="/media/demo.mp4"')
  })

  it('renders the capture marker when there is no src', async () => {
    const html = await render(ProjectVideo, { label: 'Demo', pendingLabel: 'Video pending' })
    expect(html).not.toContain('<video')
    expect(html).toContain('id="demo"')
    expect(html).toContain('Video pending')
  })
})

describe('ProjectImage', () => {
  it('renders a picture with AVIF/WebP sources and explicit dimensions', async () => {
    const html = await render(ProjectImage, {
      image: { src: '/img/hno.png', width: 1600, height: 1000 },
      alt: 'Screenshot',
      pendingLabel: 'Pending',
    })
    expect(html).toContain('<picture')
    expect(html).toContain('srcset="/img/hno.avif" type="image/avif"')
    expect(html).toContain('srcset="/img/hno.webp" type="image/webp"')
    expect(html).toContain('src="/img/hno.png"')
    expect(html).toContain('width="1600"')
    expect(html).toContain('height="1000"')
    expect(html).toContain('loading="lazy"')
    expect(html).toContain('alt="Screenshot"')
  })

  it('renders the capture marker when there is no image', async () => {
    const html = await render(ProjectImage, { alt: 'Screenshot', pendingLabel: 'Capture pending' })
    expect(html).not.toContain('<img')
    expect(html).toContain('Capture pending')
  })
})

describe('imageSources', () => {
  it('derives modern formats from the asset extension', () => {
    expect(imageSources({ src: '/a/b.c/shot.jpg', width: 1, height: 1 })).toEqual({
      avif: '/a/b.c/shot.avif',
      webp: '/a/b.c/shot.webp',
      fallback: '/a/b.c/shot.jpg',
    })
  })
})

describe('errorLocaleFromPath', () => {
  it('uses the default language without prefix', () => {
    expect(errorLocaleFromPath('/nope', locales, 'en')).toBe('en')
    expect(errorLocaleFromPath('/', locales, 'en')).toBe('en')
    expect(errorLocaleFromPath('/projects/x?y=1', locales, 'en')).toBe('en')
  })

  it('uses ES under the /es prefix, with query and hash', () => {
    expect(errorLocaleFromPath('/es', locales, 'en')).toBe('es')
    expect(errorLocaleFromPath('/es/projects/nope', locales, 'en')).toBe('es')
    expect(errorLocaleFromPath('/es?x=1#h', locales, 'en')).toBe('es')
  })

  it('does not mistake a path starting with the letters es for the prefix', () => {
    expect(errorLocaleFromPath('/espacio', locales, 'en')).toBe('en')
  })
})

describe('project lookup', () => {
  it('returns undefined for an unknown slug', () => {
    expect(getProject('does-not-exist')).toBeUndefined()
    expect(nextProject('does-not-exist')).toBeUndefined()
  })

  it('next is circular', () => {
    const last = projects[projects.length - 1]
    const first = projects[0]
    expect(last && first && nextProject(last.slug)?.slug).toBe(first?.slug)
    expect(nextProject(projects[0]?.slug ?? '')?.slug).toBe(projects[1]?.slug)
  })
})

describe('CaseSection', () => {
  it('renders the numbered label, the title and the slot content', async () => {
    const { default: CaseSection } = await import('../app/components/project/CaseSection.vue')
    const html = await renderToString(
      createSSRApp({
        components: { CaseSection },
        template: '<CaseSection index="02" title="Decisions"><p>Body</p></CaseSection>',
      }),
    )
    expect(html).toContain('02')
    expect(html).toContain('<h2')
    expect(html).toContain('Decisions')
    expect(html).toContain('<p>Body</p>')
    expect(html).toContain('border-t border-line')
  })
})
