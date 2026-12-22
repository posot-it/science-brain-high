import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// 페이지 네 개: 고등 과학 포털(index.html), 화학 가상 실험실(K-chem/index.html), 물리 가상 실험실(K-phys/index.html), 생명과학 가상 실험실(K-bio/index.html)
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        chemical: resolve(import.meta.dirname, 'K-chem/index.html'),
        physics: resolve(import.meta.dirname, 'K-phys/index.html'),
        biology: resolve(import.meta.dirname, 'K-bio/index.html'),
      },
    },
  },
})
