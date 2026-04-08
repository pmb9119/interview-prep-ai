import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

// Read API key directly from .env.local next to this config file
let apiKey = ''
try {
  const raw = readFileSync(resolve(__dirname, '.env.local'), 'utf-8')
  const m = raw.match(/VITE_ANTHROPIC_API_KEY=(.+)/)
  if (m) apiKey = m[1].trim()
} catch {}

if (!apiKey) {
  console.warn('\n⚠️  No API key found in .env.local — interview simulation will not work.\n')
}

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/anthropic': {
        target: 'https://api.anthropic.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/anthropic/, ''),
        headers: {
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
      },
    },
  },
})
