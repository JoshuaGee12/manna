import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    // The pages call /api on their own address, both here and online.
    proxy: { '/api': 'http://localhost:5000' },
  },
})