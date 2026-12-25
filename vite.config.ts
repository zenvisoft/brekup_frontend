import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The backend (../brekup_backend) runs on port 4000. Going through this proxy keeps everything on one
// address, so the sign-in cookie just works.
const BACKEND = 'http://localhost:4000';

// `npm run dev:lan`: a second, https address for phones and other computers on the same Wi-Fi, because
// browsers only allow the camera on https or localhost. It can run next to `npm run dev`.
export default defineConfig(async ({ mode }) => ({
  plugins: [react(), ...(mode === 'lan' ? [(await import('@vitejs/plugin-basic-ssl')).default()] : [])],
  cacheDir: mode === 'lan' ? 'node_modules/.vite-lan' : undefined,
  server: {
    ...(mode === 'lan' ? { host: true, port: 5174, strictPort: true } : {}),
    proxy: {
      // changeOrigin off: the backend compares the page's address with the one it was called on.
      '/api': { target: BACKEND, changeOrigin: false },
      '/socket.io': { target: BACKEND, changeOrigin: false, ws: true },
    },
  },
  // The built app, for `npm run tunnel` (ngrok). Only reachable from this computer and through the tunnel.
  preview: {
    host: '127.0.0.1',
    port: 5175,
    strictPort: true,
    allowedHosts: ['.ngrok-free.app', '.ngrok-free.dev', '.ngrok.app', '.ngrok.dev', '.ngrok.io'],
  },
}));
