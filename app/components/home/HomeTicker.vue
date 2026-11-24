<script setup lang="ts">
const { tm, rt } = useI18n()
// Por qué: la lista vive en i18n (array de mensajes); rt() resuelve cada elemento al idioma activo
const items = computed(() => (tm('ticker') as string[]).map((m) => rt(m)))
</script>

<template>
  <!-- Decorativo: la misma información está en la sección de enfoque como texto estático -->
  <div class="relative z-2 overflow-hidden bg-field text-field-fg" aria-hidden="true">
    <div class="flex w-max motion-safe:animate-[marquee_40s_linear_infinite] motion-reduce:w-auto motion-reduce:justify-center">
      <ul
        v-for="copy in 2"
        :key="copy"
        class="flex items-center motion-reduce:flex-wrap motion-reduce:justify-center"
        :class="copy === 2 ? 'motion-reduce:hidden' : ''"
      >
        <li
          v-for="(item, i) in items"
          :key="item"
          class="inline-flex items-center gap-3.5 px-7 py-[15px] font-display text-[15px] leading-none font-extrabold tracking-[0.08em] whitespace-nowrap uppercase after:ml-3.5 after:size-2 after:rotate-45 after:bg-field-fg after:content-[''] before:size-2.5 before:rounded-full before:bg-field-fg"
          :class="i === 0 ? 'before:content-[\'\']' : ''"
        >
          {{ item }}
        </li>
      </ul>
    </div>
  </div>
</template>
