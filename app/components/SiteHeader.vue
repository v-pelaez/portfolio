<script setup lang="ts">
import { normalizePath } from '~/utils/sectionNav'

const localePath = useLocalePath()
const route = useRoute()
const { open, ariaExpanded, toggle, close, onKeydown } = useMenu()
const menuButton = ref<HTMLButtonElement | null>(null)

const links = computed(() => {
  const home = localePath('/')
  return [
    { key: 'work', href: `${home}#work` },
    { key: 'experience', href: `${home}#experience` },
    { key: 'about', href: `${home}#about` },
    { key: 'contact', href: `${home}#contact` },
  ] as const
})

const isHome = computed(() => normalizePath(route.path) === normalizePath(localePath('/')))
const { activeSection, update: updateActiveSection } = useActiveSection(isHome)

// Por qué: Esc cierra el menú y devuelve el foco al botón para no perder la posición del teclado
function handleKeydown(event: KeyboardEvent) {
  if (onKeydown(event)) menuButton.value?.focus()
}

const stopPageFinish = useNuxtApp().hooks.hook('page:finish', updateActiveSection)
onMounted(() => document.addEventListener('keydown', handleKeydown))
onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleKeydown)
  stopPageFinish()
})

// El menú se cierra al navegar (cambio de ruta o de hash)
watch(() => route.fullPath, close)

// Cabecera sticky: se oculta al bajar y reaparece sólida al subir (headerState)
const headerEl = ref<HTMLElement | null>(null)
const focusInside = ref(false)
const { hidden, solid, update } = useHideOnScroll(open, focusInside)
function onFocusIn() {
  focusInside.value = true
  update()
}
function onFocusOut(event: FocusEvent) {
  focusInside.value = !!headerEl.value?.contains(event.relatedTarget as Node | null)
}
watch(open, update)

const navLink =
  'focus-ring inline-flex min-h-11 items-center font-display text-[13px] font-bold tracking-[0.14em] uppercase'
</script>

<template>
  <header
    ref="headerEl"
    class="sticky top-0 z-30 flex min-h-18 items-center justify-between gap-4 border-b px-4 py-2 transition-transform duration-300 motion-reduce:transition-none sm:px-8 lg:px-[max(48px,calc((100cqi-1280px)/2))]"
    :class="[solid ? 'border-line bg-bg' : 'border-transparent', hidden ? '-translate-y-full' : 'translate-y-0']"
    @focusin="onFocusIn"
    @focusout="onFocusOut"
  >
    <NuxtLink
      :to="localePath('/')"
      :aria-label="$t('nav.home')"
      class="focus-ring inline-flex min-h-11 items-center font-serif text-[34px] leading-none font-light text-fg italic"
      style="font-variation-settings: 'WONK' 1, 'opsz' 144"
      @click="close"
    >
      v<span class="text-hot">.</span>&nbsp;peláez
    </NuxtLink>

    <nav :aria-label="$t('nav.label')" class="hidden items-center gap-8 lg:flex">
      <a
        v-for="link in links"
        :key="link.key"
        :href="link.href"
        :aria-current="activeSection === link.key ? 'true' : undefined"
        :class="[
          navLink,
          'whitespace-nowrap hover:underline hover:decoration-2 hover:underline-offset-[0.4em]',
          activeSection === link.key && 'underline decoration-2 underline-offset-[0.4em]',
        ]"
        >{{ $t(`nav.${link.key}`) }}</a
      >
      <span class="inline-flex shrink-0 items-center gap-[18px]">
        <LanguageSwitcher />
        <ThemeToggle />
      </span>
    </nav>

    <button
      ref="menuButton"
      type="button"
      class="focus-ring inline-flex min-h-11 items-center gap-2.5 px-1 font-display text-[13px] font-extrabold tracking-[0.14em] uppercase lg:hidden"
      :aria-expanded="ariaExpanded"
      aria-controls="mobile-menu"
      @click="toggle"
    >
      <span aria-hidden="true" class="text-lg tracking-[-0.1em] text-hot">|||</span>
      {{ open ? $t('nav.close') : $t('nav.menu') }}
    </button>

    <div
      v-show="open"
      id="mobile-menu"
      class="absolute inset-x-4 top-[calc(100%-4px)] bg-field px-[22px] pt-2 pb-[18px] text-field-fg shadow-2xl sm:inset-x-8 lg:hidden [&_:focus-visible]:outline-field-fg"
    >
      <nav :aria-label="$t('nav.label')" class="grid">
        <a
          v-for="link in links"
          :key="link.key"
          :href="link.href"
          :aria-current="activeSection === link.key ? 'true' : undefined"
          :class="[
            navLink,
            'min-h-14! border-b border-field-fg/30 text-[26px]! font-extrabold tracking-[-0.01em]!',
            activeSection === link.key && 'underline decoration-2 underline-offset-[0.25em]',
          ]"
          @click="close"
          >{{ $t(`nav.${link.key}`) }}</a
        >
      </nav>
      <div class="mt-2 flex w-full items-center justify-between">
        <LanguageSwitcher on-field />
        <ThemeToggle />
      </div>
    </div>
  </header>
</template>
