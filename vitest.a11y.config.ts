import { defineConfig } from 'vitest/config'

// Config aparte: los .spec.ts quedan fuera de `npm test` porque necesitan navegador (Edge instalado)
export default defineConfig({
  test: { environment: 'node', include: ['tests/**/*.spec.ts'], testTimeout: 60000, hookTimeout: 60000 },
})
