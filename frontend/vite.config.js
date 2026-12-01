import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Send every /api call to the backend server
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
});
