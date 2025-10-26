import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { pageIndexerPlugin } from './src/vite-plugins/page-indexer'

export default defineConfig({
  plugins: [react(), tailwindcss(), pageIndexerPlugin()],
})
