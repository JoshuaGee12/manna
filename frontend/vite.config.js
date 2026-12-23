import process from 'node:process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { version } from './package.json'

// Vercel says which commit it is building. Anywhere else this is a local copy.
const commit = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) || 'local'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  define: {
    'import.meta.env.VITE_APP_VERSION': JSON.stringify(`v${version} (${commit})`),
  },
  server: {
    // The pages call /api on their own address, both here and online.
    proxy: { '/api': 'http://localhost:5000' },
  },
})