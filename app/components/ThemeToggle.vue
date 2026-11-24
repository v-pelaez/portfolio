<script setup lang="ts">
const { theme, toggle } = useTheme()
</script>

<template>
  <button
    type="button"
    class="focus-ring inline-grid size-11 place-items-center"
    :aria-label="$t('theme.toggle')"
    :aria-pressed="theme === 'dark'"
    @click="toggle"
  >
    <svg viewBox="0 0 24 24" aria-hidden="true" class="size-[22px]">
      <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2" />
      <path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" />
    </svg>
  </button>
</template>
