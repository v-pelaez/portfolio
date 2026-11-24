<script setup lang="ts">
// Acción en cursiva mayúscula con flecha en --hot (sin botones "pastilla"); objetivo táctil >= 44px
withDefaults(
  defineProps<{ to?: string; href?: string; arrow?: string; external?: boolean; download?: boolean }>(),
  { to: undefined, href: undefined, arrow: '↘', external: false, download: false },
)

const cls =
  'focus-ring group/act inline-flex min-h-11 items-center gap-[0.55em] font-serif text-[17px] font-semibold tracking-[0.06em] text-fg uppercase italic lg:text-[19px]'
</script>

<template>
  <NuxtLink v-if="to" :to="to" :class="cls">
    <span class="group-hover/act:underline group-hover/act:decoration-2 group-hover/act:underline-offset-[0.25em]"><slot /></span>
    <span class="font-sans text-[1.25em] leading-none font-extrabold text-hot transition-transform not-italic group-hover/act:translate-x-[3px] group-hover/act:translate-y-[3px]" aria-hidden="true">{{ arrow }}&#xFE0E;</span>
  </NuxtLink>
  <a
    v-else
    :href="href"
    :class="cls"
    :download="download ? '' : undefined"
    :target="external ? '_blank' : undefined"
    :rel="external ? 'noopener' : undefined"
  >
    <span class="group-hover/act:underline group-hover/act:decoration-2 group-hover/act:underline-offset-[0.25em]"><slot /></span>
    <span class="font-sans text-[1.25em] leading-none font-extrabold text-hot transition-transform not-italic group-hover/act:translate-x-[3px] group-hover/act:translate-y-[3px]" aria-hidden="true">{{ arrow }}&#xFE0E;</span>
  </a>
</template>
