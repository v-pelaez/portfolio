import { site } from '~/config/site'
import { alternateLinks, canonicalUrl, ogImageUrl, ogLocale, type SeoInput, type SeoLink } from '~/utils/seo'

interface PageSeoOptions {
  title: MaybeRefOrGetter<string>
  description: MaybeRefOrGetter<string>
  // Ruta sin prefijo de idioma
  path: MaybeRefOrGetter<string>
  type?: 'website' | 'article'
  noindex?: boolean
  jsonLd?: (ctx: { canonical: string; language: string }) => Record<string, unknown>
}

// Metadatos por ruta e idioma. La URL base sale de site.url (misma fuente que nuxt.config).
export function usePageSeo(options: PageSeoOptions) {
  const { t, locale, locales, defaultLocale } = useI18n()

  const infos = computed(() =>
    locales.value.map((l) => (typeof l === 'string' ? { code: l, language: l } : { code: l.code, language: l.language ?? l.code })),
  )
  const input = computed<SeoInput>(() => ({
    siteUrl: site.url,
    path: toValue(options.path),
    locale: locale.value,
    locales: infos.value,
    defaultLocale,
  }))
  const canonical = computed(() => canonicalUrl(input.value))
  const image = ogImageUrl(site.url)
  const language = computed(() => infos.value.find((l) => l.code === locale.value)?.language ?? locale.value)

  // Por qué: una página noindex (404) no declara canonical ni alternates; apuntarían a una URL inexistente.
  // El cast es porque el tipo de unhead exige campos extra en rel=alternate que no aplican a hreflang.
  const links = computed<SeoLink[]>(() =>
    options.noindex ? [] : [{ rel: 'canonical', href: canonical.value }, ...alternateLinks(input.value)],
  )
  useHead({
    link: links as never,
    script: options.jsonLd
      ? [
          {
            key: 'page-jsonld',
            type: 'application/ld+json',
            innerHTML: () => JSON.stringify(options.jsonLd!({ canonical: canonical.value, language: language.value })),
          },
        ]
      : undefined,
  })

  useSeoMeta({
    title: options.title,
    description: options.description,
    robots: options.noindex ? 'noindex, nofollow' : undefined,
    ogTitle: options.title,
    ogDescription: options.description,
    ogUrl: canonical,
    ogImage: image,
    // Por qué: con las medidas declaradas, LinkedIn no genera una miniatura de baja resolución en la primera lectura
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageType: 'image/png',
    ogImageAlt: () => t('seo.ogImageAlt'),
    ogType: options.type ?? 'website',
    ogLocale: () => ogLocale(language.value),
    ogSiteName: () => t('site.brand'),
    twitterCard: 'summary_large_image',
    twitterTitle: options.title,
    twitterDescription: options.description,
    twitterImage: image,
  })
}
