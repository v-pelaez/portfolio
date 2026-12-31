<script setup lang="ts">
import { headlineCrossIndex } from '../../utils/crossedHeadlines'
import { ref, watch } from 'vue'
import CrossedHeading from '../CrossedHeading.vue'
import { useCopyToClipboard } from '../../composables/useCopyToClipboard'
import { track } from '../../utils/analytics'
import type { CvChoice } from '../../utils/cv'
import ActionIcon from './ActionIcon.vue'
import ActionLink from './ActionLink.vue'

const props = withDefaults(
  defineProps<{ email: string; github?: string; linkedin?: string; cv?: CvChoice | null }>(),
  { github: '', linkedin: '', cv: null },
)

const { copied, error, copy } = useCopyToClipboard()
const emailEl = ref<HTMLElement | null>(null)

// Respaldo si no hay Clipboard API o se rechaza: selecciona el texto para que el usuario pulse Ctrl+C
function selectEmail() {
  const el = emailEl.value
  const sel = typeof window === 'undefined' ? null : window.getSelection()
  if (!el || !sel) return
  const range = document.createRange()
  range.selectNodeContents(el)
  sel.removeAllRanges()
  sel.addRange(range)
}

async function onCopy() {
  // Se cuenta el intento: si el portapapeles falla, el email queda seleccionado para copiarlo a mano
  track({ name: 'contact-email', data: { method: 'copy' } })
  const ok = await copy(props.email)
  if (!ok) selectEmail()
}
watch(error, (e) => e && selectEmail())

// Los TODO: del contenido provisional no son enlaces reales: no se pintan
const isSet = (v: string) => v !== '' && !v.startsWith('TODO:')

const actionCls =
  'focus-ring group/act inline-flex min-h-11 cursor-pointer items-center gap-[0.55em] font-serif text-[17px] font-semibold tracking-[0.06em] text-fg uppercase italic lg:text-[19px]'
</script>

<template>
  <section
    id="contact"
    aria-labelledby="contact-title"
    class="relative scroll-mt-20 border-t border-line px-4 py-[clamp(56px,11cqi,128px)] sm:px-8 lg:px-12"
  >
    <h2 id="contact-title" class="text-[min(8.2cqi,100px)] leading-[1.05]">
      <span class="sr-only">{{ $t('contact.headline.first') }} {{ $t('contact.headline.second') }}</span>
      <span class="block" aria-hidden="true">
        <CrossedHeading class="block whitespace-nowrap" level="span" :text="$t('contact.headline.first')" :cross-index="headlineCrossIndex('contact.headline.first', $t('contact.headline.first'))" />
        <CrossedHeading class="block whitespace-nowrap" level="span" :text="$t('contact.headline.second')" :cross-index="-1" />
      </span>
    </h2>
    <p class="mt-7 text-[17px] text-muted">
      <span class="sm:block">{{ $t('contact.leadQuestion') }}</span> <span class="sm:block">{{ $t('contact.leadAnswer') }}</span>
    </p>

    <a
      ref="emailEl"
      :href="`mailto:${email}`"
      @click="track({ name: 'contact-email', data: { method: 'link' } })"
      class="focus-ring mt-7 block font-display text-[min(5cqi,40px)] leading-[1.1] font-extrabold tracking-[-0.02em] [overflow-wrap:anywhere] text-fg underline decoration-acid decoration-[3px] underline-offset-[0.2em]"
      >{{ email }}</a
    >

    <div class="mt-2.5">
      <button type="button" :class="actionCls" @click="onCopy">
        <span class="group-hover/act:underline group-hover/act:decoration-2 group-hover/act:underline-offset-[0.25em]">{{
          copied ? $t('actions.emailCopied') : $t('actions.copyEmail')
        }}</span>
        <ActionIcon :kind="copied ? 'copied' : 'copy'" />
      </button>
    </div>
    <!-- Región viva siempre presente en el DOM (los lectores solo anuncian cambios de una región ya existente).
         El aviso visible es el propio botón (EMAIL COPIED + check), así que el mensaje de éxito es sr-only; el error sigue visible -->
    <p class="mt-1 min-h-7 text-[15px]" role="status" aria-live="polite" data-testid="status">
      <span v-if="copied" class="sr-only">{{ $t('contact.copied') }}</span>
      <span v-else-if="error">{{ $t('contact.copyFailed') }}</span>
    </p>

    <div class="mt-[clamp(28px,5cqi,56px)] flex flex-wrap gap-x-8 border-t border-line pt-3">
      <ActionLink v-if="isSet(github)" :href="github" to="reach" external :event="{ name: 'contact-github' }">{{ $t('actions.github') }}</ActionLink>
      <ActionLink v-if="isSet(linkedin)" :href="linkedin" to="reach" external :event="{ name: 'contact-linkedin' }">{{ $t('actions.linkedin') }}</ActionLink>
      <ActionLink
        v-if="cv"
        :href="cv.href"
        to="download"
        download
        :event="{ name: 'cv-download', data: { language: cv.locale } }"
      >
        {{ cv.fallback ? $t('home.cvOther', { lang: cv.locale.toUpperCase() }) : $t('actions.downloadCv') }}
      </ActionLink>
    </div>
  </section>
</template>
