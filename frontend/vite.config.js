import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), '')

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/task': {
          target: mode === 'production' ? env.SERVER_ORIGIN : 'http://localhost:3000',
          changeOrigin: true,
        },
      },
    },
  }
})
