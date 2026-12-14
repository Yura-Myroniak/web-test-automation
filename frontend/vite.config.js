import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Dev-сервер Vite працює на порту 5173, а mock REST API — на 3001.
// Усі запити з префіксом /api проксуються на mock-сервер, тому в коді
// фронтенду не потрібно вказувати адресу сервера й не виникає проблем із CORS.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': process.env.API_TARGET ?? 'http://localhost:3001', // для справжнього backend: API_TARGET=http://localhost:3002
    },
  },
});
