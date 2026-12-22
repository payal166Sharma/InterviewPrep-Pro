import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The browser talks to /api and /uploads on port 5173; Vite forwards them to the backend on port 5000.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5000',
      '/uploads': 'http://localhost:5000',
    },
  },
});
