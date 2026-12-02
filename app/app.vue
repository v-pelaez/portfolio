<script setup lang="ts">
import { LOCALE_PATH_KEY } from './utils/richText'

// Por qué: RichInline pinta enlaces internos ([texto](/ruta)) y necesita la ruta del idioma activo
provide(LOCALE_PATH_KEY, useLocalePath())
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
