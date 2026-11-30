import process from 'node:process'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

  server: {
    host: '0.0.0.0',
    proxy: {
      '/api':  {
        target: process.env.SHOP_API_ORIGIN || 'http://backend:8000',
      },
    },
  },
})
