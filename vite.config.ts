import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

const apiProxy = {
  target: 'http://127.0.0.1:3333',
  changeOrigin: true
}

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  },
  server: {
    proxy: {
      '/auth': apiProxy,
      '/comuns': apiProxy,
      '/ebis': apiProxy,
      '/ebi-occurrences': apiProxy,
      '/responsaveis': apiProxy,
      '/criancas': apiProxy,
      '/usuarios': apiProxy,
      '/health': apiProxy
    }
  }
})
