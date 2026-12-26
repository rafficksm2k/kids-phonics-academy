import http from 'node:http'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const apiAgent = new http.Agent({ keepAlive: false })

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true,
        timeout: 60_000,
        proxyTimeout: 60_000,
        agent: apiAgent,
        configure(proxy) {
          proxy.on('error', (err, _req, res) => {
            console.error('[vite] API proxy error:', err.message);
            if (res && !res.headersSent) {
              res.writeHead(502, { 'Content-Type': 'application/json' });
              res.end(
                JSON.stringify({
                  message:
                    'API is not running on port 5000. Start it with: cd server && npm run dev'
                })
              );
            }
          });
        }
      }
    }
  }
})
