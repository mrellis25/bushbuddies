import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'
import { shared } from './vite.config.js'

export default defineConfig(({ mode }) => ({
  ...shared(mode),
  root: fileURLToPath(new URL('./owner-app', import.meta.url)),
  server: { port: 5174 },
  build: { outDir: fileURLToPath(new URL('./dist/owner', import.meta.url)), emptyOutDir: true },
}))
