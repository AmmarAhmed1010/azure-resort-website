import { authPlugin } from './server/auth-plugin.mjs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  cacheDir: 'node_modules/.vite-azure-' + (process.argv.includes('--port') ? process.argv[process.argv.indexOf('--port') + 1] : '5181'),
  plugins: [authPlugin(), react(), tailwindcss()],
  server: { host: '0.0.0.0', port: 5181, strictPort: true },
  preview: { host: '0.0.0.0', port: 5181, strictPort: true },
})
