<script setup lang="ts">
import { LOCALE_PATH_KEY } from './utils/richText'
// Por qué ?url: da la dirección final (con hash) del fichero que usa el @font-face de main.css
import frauncesItalicUrl from './assets/fonts/fraunces-italic-latin.woff2?url'

// Por qué: RichInline pinta enlaces internos ([texto](/ruta)) y necesita la ruta del idioma activo
provide(LOCALE_PATH_KEY, useLocalePath())

// Por qué precargar solo esta: el logo de la cabecera y la letra tachada del titular del hero la necesitan en el primer pintado.
// Sin precarga el navegador no la pide hasta leer el CSS, y el texto cambia de tipografía tarde (salto de layout)
useHead({ link: [{ rel: 'preload', as: 'font', type: 'font/woff2', href: frauncesItalicUrl, crossorigin: 'anonymous' }] })
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
