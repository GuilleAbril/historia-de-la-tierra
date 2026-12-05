/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Ruta base de la web. En local es '/'; el workflow de GitHub Pages pasa
  // BASE_PATH='/<nombre-del-repo>/', así que renombrar el repo no rompe nada (ver 06-despliegue.md).
  base: process.env.BASE_PATH ?? '/',
  // Puerto fijo distinto del 5173 por defecto, que queda libre para otro frontend.
  // strictPort: si el 5180 está ocupado, Vite falla en vez de saltar a otro puerto.
  server: { port: 5180, strictPort: true },
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}', 'src/**/*.test.{ts,tsx}'],
    css: false,
  },
})
