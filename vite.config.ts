/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base odpovídá názvu repozitáře kvůli nasazení na GitHub Pages
export default defineConfig({
  base: '/sachovy-trener/',
  plugins: [react(), tailwindcss()],
  // Databáze zahájení (openings.json) je samostatný, líně načítaný chunk ~450 kB.
  build: { chunkSizeWarningLimit: 600 },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    globals: true,
  },
})
