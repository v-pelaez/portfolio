<script setup lang="ts">
const { tm, rt, t } = useI18n()

const KEYS = ['frontend', 'backend', 'delivery'] as const
const columns = computed(() =>
  KEYS.map((key) => ({
    key,
    title: t(`focus.columns.${key}.title`),
    items: (tm(`focus.columns.${key}.items`) as string[]).map((m) => rt(m)),
  })),
)

// Por qué: el cruce cae en la "I" de ENGINEERING / en la "N" tras la "I" de INGENIERÍA, como en la maqueta
const title = computed(() => t('focus.title'))
const crossIndex = computed(() => {
  const en = title.value.indexOf('ENGINEERING')
  if (en >= 0) return en + 8
  const es = title.value.indexOf('INGENIERÍA')
  return es >= 0 ? es + 1 : -1
})
</script>

<template>
  <section
    id="focus"
    aria-labelledby="focus-title"
    class="relative scroll-mt-16 border-t border-line px-4 py-[clamp(56px,11cqi,128px)] sm:px-8 lg:px-12"
  >
    <div class="mb-[clamp(32px,6cqi,72px)]">
      <CrossedHeading
        id="focus-title"
        class="block text-[min(8.2cqi,100px)] leading-[0.95]"
        level="h2"
        :text="title"
        :cross-index="crossIndex"
      />
    </div>
    <div class="grid gap-12 lg:grid-cols-3 lg:gap-10">
      <div v-for="col in columns" :key="col.key" class="min-w-0">
        <h3 class="pb-4 font-display text-[clamp(17px,2cqi+8px,26px)] leading-none font-extrabold tracking-[-0.02em] uppercase">
          {{ col.title }}
        </h3>
        <ul>
          <li v-for="item in col.items" :key="item" class="border-t border-line py-[15px] last:border-b">{{ item }}</li>
        </ul>
      </div>
    </div>
  </section>
</template>
