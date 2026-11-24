<script setup lang="ts">
const { locale, locales } = useI18n()
const { init } = useTheme()

// Por qué: <html lang> debe seguir al idioma activo tanto en el HTML prerenderizado como al cambiar de ruta
const lang = computed(() => {
  const current = locales.value.find((l) => typeof l !== 'string' && l.code === locale.value)
  return typeof current === 'object' ? (current.language ?? locale.value) : locale.value
})
useHead({ htmlAttrs: { lang } })

// Sincroniza el estado del tema con la clase que ya puso el script inline del head
onMounted(init)
</script>

<template>
  <div class="grain min-h-screen overflow-x-clip">
    <SkipLink target-id="main" />
    <SiteHeader />
    <main id="main" tabindex="-1" class="outline-none">
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>
