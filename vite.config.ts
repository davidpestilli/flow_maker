import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  
  // Configuração para GitHub Pages
  base: process.env.NODE_ENV === 'production' ? '/flow_maker/' : '/',
  
  // Configurações de build otimizadas
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'reactflow-vendor': ['reactflow'],
          'supabase-vendor': ['@supabase/supabase-js']
        }
      }
    }
  },
  
  // Configurações do servidor de desenvolvimento
  server: {
    port: 3000,
    open: true
  },
  
  // Configurações de preview (para testar o build)
  preview: {
    port: 4173,
    open: true
  }
})