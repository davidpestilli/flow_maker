import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/flow_maker/', // Substitua pelo nome do seu repositório
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          reactflow: ['reactflow']
        }
      }
    }
  },
  // Configuração para desenvolvimento local
  server: {
    port: 3000,
    host: true
  },
  // Configuração para preview
  preview: {
    port: 4173,
    host: true
  }
})