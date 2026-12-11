import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'

const path = (p) => fileURLToPath(new URL(p, import.meta.url))

// "@backend" resolves to sample data in demo mode, so demo code never ships to production.
export const shared = (mode) => {
  const demo = loadEnv(mode, path('.'), 'VITE_').VITE_DEMO === 'true'
  return {
    envDir: path('.'),
    publicDir: path('./public'),
    plugins: [react(), tailwindcss()],
    resolve: { alias: { '@backend': path(`./src/lib/api/${demo ? 'demo' : 'firebase'}.js`), '@owner-backend': path(`./owner-app/src/api.${demo ? 'demo' : 'live'}.js`), '@': path('./src') } },
  }
}

export default defineConfig(({ mode }) => ({ ...shared(mode), build: { outDir: 'dist/app', emptyOutDir: true } }))
