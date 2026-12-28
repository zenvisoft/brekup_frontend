import type { Server } from 'node:http';
import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// The backend (../brekup_backend) runs on port 4000. Going through this proxy keeps everything on one
// address, so the sign-in cookie just works.
const BACKEND = 'http://localhost:4000';

// Node closes idle connections after 5 seconds. ngrok keeps them for reuse, and a request sent at that very
// moment is lost, for example when someone comes back from Google's sign-in window. So keep them open longer.
const keepConnections = (): Plugin => {
  const apply = ({ httpServer }: { httpServer: unknown }) => {
    const server = httpServer as Server | null;
    if (server) server.keepAliveTimeout = 120_000;
  };
  return { name: 'keep-connections', configureServer: apply, configurePreviewServer: apply };
};

// `npm run dev:lan`: a second, https address for phones and other computers on the same Wi-Fi, because
// browsers only allow the camera on https or localhost. It can run next to `npm run dev`.
export default defineConfig(async ({ mode }) => ({
  plugins: [react(), keepConnections(), ...(mode === 'lan' ? [(await import('@vitejs/plugin-basic-ssl')).default()] : [])],
  cacheDir: mode === 'lan' ? 'node_modules/.vite-lan' : undefined,
  // The nudity check runs in a module worker. Naming its packages here saves a page reload in development.
  worker: { format: 'es' as const },
  optimizeDeps: { include: ['@tensorflow/tfjs-core', '@tensorflow/tfjs-converter', '@tensorflow/tfjs-backend-wasm', 'nsfwjs/models/mobilenet_v2_mid'] },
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
