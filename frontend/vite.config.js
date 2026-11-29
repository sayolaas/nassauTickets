import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Tudo que começa com /api é repassado para o backend
  server: { proxy: { '/api': 'http://localhost:3000' } },
});
