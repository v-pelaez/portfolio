import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

// El plugin de Vue permite renderizar componentes SFC sin dependencias de Nuxt en tests de node (SSR)
export default defineConfig({
  plugins: [vue()],
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
})
