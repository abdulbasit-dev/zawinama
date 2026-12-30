import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Lets `npm run dev` and `npm run preview` answer /api/search the way Vercel does.
const api = () => {
  const mount = async (server) => {
    const { default: handler } = await import('./api/search.js')
    server.middlewares.use('/api/search', handler)
  }
  return { name: 'local-api', configureServer: mount, configurePreviewServer: mount }
}
export default defineConfig({
  plugins: [react(), api()],
  build: { rolldownOptions: { input: ['index.html', 'maps.html', 'support.html'] } },
})
