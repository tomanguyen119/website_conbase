import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Lead API (ASP.NET Core, ../api) runs on :5090 in development; same-origin /api in production (reverse proxy).
export default defineConfig({
  plugins: [react()],
  server: { port: 5175, proxy: { '/api': 'http://localhost:5090' } },
  build: {
    sourcemap: false, cssCodeSplit: true, assetsInlineLimit: 2048,
    // Admin is a separate, non-indexed entry: its code is never shipped with the public pages.
    rollupOptions: { input: { main: 'index.html', admin: 'admin/index.html' } },
  },
});
