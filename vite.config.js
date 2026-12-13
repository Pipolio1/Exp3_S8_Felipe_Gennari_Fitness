import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Ruta base necesaria para GitHub Pages (debe coincidir con el
  // nombre del repositorio): Exp3_S8_Felipe_Gennari_Fitness
  base: '/Exp3_S8_Felipe_Gennari_Fitness/',
  plugins: [react()],
})
