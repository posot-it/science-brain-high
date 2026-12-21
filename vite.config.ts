import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// 페이지 두 개: 고등 과학 포털(index.html), 화학 가상 실험실(chemical/index.html)
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        chemical: resolve(import.meta.dirname, 'chemical/index.html'),
      },
    },
  },
})
